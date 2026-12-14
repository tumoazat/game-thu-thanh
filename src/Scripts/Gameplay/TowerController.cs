using UnityEngine;
using TowerDefense.Core;
using TowerDefense.Data;

namespace TowerDefense.Gameplay
{
    public class TowerController : MonoBehaviour
    {
        [SerializeField] private TowerData data;
        [SerializeField] private Transform firePoint;

        private float fireCooldown = 0f;
        public int CurrentLevel { get; private set; } = 1;
        public int TotalInvestedGold { get; private set; }
        public TowerData Data => data;

        public void Initialize(TowerData towerData)
        {
            data = towerData;
            CurrentLevel = 1;
            TotalInvestedGold = towerData != null ? towerData.buildCost : 0;
        }

        public bool CanUpgrade()
        {
            return data != null && CurrentLevel < data.maxLevel;
        }

        public int GetUpgradeCost()
        {
            return data != null ? data.GetUpgradeCost(CurrentLevel) : 0;
        }

        public bool TryUpgrade()
        {
            if (!CanUpgrade() || EconomyManager.Instance == null) return false;

            int cost = GetUpgradeCost();
            if (!EconomyManager.Instance.SpendGold(cost)) return false;

            CurrentLevel++;
            TotalInvestedGold += cost;
            return true;
        }

        public int GetSellRefund()
        {
            if (data == null) return 0;
            return Mathf.RoundToInt(TotalInvestedGold * data.sellRefundRatio);
        }

        public void Sell()
        {
            if (EconomyManager.Instance != null)
            {
                EconomyManager.Instance.AddGold(GetSellRefund());
            }
            Destroy(gameObject);
        }

        private void Update()
        {
            if (data == null) return;

            fireCooldown -= Time.deltaTime;
            if (fireCooldown <= 0f)
            {
                EnemyController target = FindTarget();
                if (target != null)
                {
                    Shoot(target);
                    fireCooldown = 1f / Mathf.Max(0.01f, data.fireRate);
                }
            }
        }

        private EnemyController FindTarget()
        {
            EnemyController[] enemies = FindObjectsOfType<EnemyController>();
            EnemyController bestTarget = null;
            float bestProgress = float.MinValue;

            foreach (EnemyController enemy in enemies)
            {
                if (!enemy.IsAlive) continue;

                float dist = Vector3.Distance(transform.position, enemy.transform.position);
                if (dist <= data.range && enemy.PathProgress > bestProgress)
                {
                    bestProgress = enemy.PathProgress;
                    bestTarget = enemy;
                }
            }

            return bestTarget;
        }

        private void Shoot(EnemyController target)
        {
            float currentDamage = data.GetDamageAtLevel(CurrentLevel);

            if (data.projectilePrefab == null)
            {
                target.TakeDamage(currentDamage, data.damageType);
                return;
            }

            Vector3 spawnPos = firePoint != null ? firePoint.position : transform.position;
            GameObject projObj = Instantiate(data.projectilePrefab, spawnPos, Quaternion.identity);
            Projectile proj = projObj.GetComponent<Projectile>();
            if (proj != null)
            {
                proj.Initialize(target, data, currentDamage);
            }
        }

        private void OnDrawGizmosSelected()
        {
            if (data == null) return;
            Gizmos.color = Color.cyan;
            Gizmos.DrawWireSphere(transform.position, data.range);
        }
    }
}
