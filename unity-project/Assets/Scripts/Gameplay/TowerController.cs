using System.Collections.Generic;
using UnityEngine;
using TowerDefense.Core;
using TowerDefense.Data;

namespace TowerDefense.Gameplay
{
    public enum TargetPriority
    {
        First,     // Gần đích nhất
        Strongest, // Máu cao nhất
        Weakest    // Máu thấp nhất
    }

    public class TowerController : MonoBehaviour
    {
        [SerializeField] private TowerData data;
        [SerializeField] private Transform firePoint;

        private Animator defenderAnimator;
        private SpriteRenderer defenderRenderer;
        private float fireCooldown = 0f;
        private float fireRateBuff = 1f;
        private float rangeBuff = 1f;
        private float stunTimer = 0f;
        private float hexTimer = 0f;

        public int CurrentLevel { get; private set; } = 1;
        public int TotalInvestedGold { get; private set; }
        public TowerBranchOption ActiveBranch { get; private set; }
        public TargetPriority Priority { get; private set; } = TargetPriority.First;
        public TowerData Data => data;
        public bool IsStunned => stunTimer > 0f;
        public bool IsHexed => hexTimer > 0f;

        private void Awake()
        {
            Transform defender = transform.Find("Defender");
            if (defender != null)
            {
                defenderAnimator = defender.GetComponent<Animator>();
                defenderRenderer = defender.GetComponent<SpriteRenderer>();
            }
            else
            {
                defenderAnimator = GetComponentInChildren<Animator>();
            }
        }

        public void Initialize(TowerData towerData, TileBuffType tileBuff = TileBuffType.None)
        {
            data = towerData;
            CurrentLevel = 1;
            ActiveBranch = null;
            TotalInvestedGold = towerData != null ? towerData.buildCost : 0;
            fireRateBuff = tileBuff == TileBuffType.Wind ? 1.2f : 1f;
            rangeBuff = tileBuff == TileBuffType.AncientStone ? 1.25f : 1f;
        }

        public void CycleTargetPriority()
        {
            Priority = (TargetPriority)(((int)Priority + 1) % 3);
        }

        public void ApplyStun(float duration)
        {
            stunTimer = Mathf.Max(stunTimer, duration);
        }

        public void ApplyHex(float duration)
        {
            hexTimer = Mathf.Max(hexTimer, duration);
        }

        public bool CanUpgrade() => data != null && CurrentLevel < data.maxLevel;
        public int GetUpgradeCost() => data != null ? data.GetUpgradeCost(CurrentLevel) : 0;

        public bool TryUpgrade(string branchId = null)
        {
            if (!CanUpgrade() || EconomyManager.Instance == null) return false;
            int cost = GetUpgradeCost();
            if (!EconomyManager.Instance.SpendGold(cost)) return false;

            CurrentLevel++;
            TotalInvestedGold += cost;

            if (CurrentLevel == 3 && !string.IsNullOrEmpty(branchId) && data.level3Branches != null)
            {
                foreach (var b in data.level3Branches)
                {
                    if (b.branchId == branchId)
                    {
                        ActiveBranch = b;
                        break;
                    }
                }
            }
            return true;
        }

        public int GetSellRefund() => data != null ? Mathf.RoundToInt(TotalInvestedGold * data.sellRefundRatio) : 0;

        public void Sell()
        {
            if (EconomyManager.Instance != null)
            {
                EconomyManager.Instance.AddGold(GetSellRefund());
            }
            Destroy(gameObject);
        }

        public float EffectiveRange =>
            data == null ? 0f : data.range * rangeBuff * (ActiveBranch != null ? ActiveBranch.rangeMult : 1f);

        private void Update()
        {
            if (data == null || data.towerType == TowerType.Mine || data.towerType == TowerType.Paladin) return;

            if (hexTimer > 0f) hexTimer = Mathf.Max(0f, hexTimer - Time.deltaTime);
            if (stunTimer > 0f)
            {
                stunTimer = Mathf.Max(0f, stunTimer - Time.deltaTime);
                return;
            }

            bool canSeeStealth = data.towerType == TowerType.Ice || data.towerType == TowerType.Poison || data.towerType == TowerType.Lightning;
            if (canSeeStealth) RevealNearbyStealth();

            fireCooldown -= Time.deltaTime;
            if (fireCooldown <= 0f)
            {
                EnemyController target = FindTarget(canSeeStealth);
                if (target != null)
                {
                    Shoot(target);
                    float perkFireRate = PerkManager.Instance != null ? PerkManager.Instance.FireRateMultiplier : 1f;
                    float branchRate = ActiveBranch != null ? ActiveBranch.fireRateMult : 1f;
                    float hexMult = IsHexed ? 0.5f : 1f;
                    fireCooldown = 1f / Mathf.Max(0.01f, data.fireRate * fireRateBuff * perkFireRate * branchRate * hexMult);
                }
            }
        }

        private void RevealNearbyStealth()
        {
            float range = EffectiveRange;
            EnemyController[] enemies = FindObjectsByType<EnemyController>();
            foreach (EnemyController enemy in enemies)
            {
                if (enemy.IsAlive && enemy.IsStealth && Vector3.Distance(transform.position, enemy.transform.position) <= range)
                {
                    enemy.Reveal(1.5f);
                }
            }
        }

        private EnemyController FindTarget(bool canSeeStealth)
        {
            EnemyController[] enemies = FindObjectsByType<EnemyController>();
            EnemyController bestTarget = null;
            float bestScore = float.MinValue;
            float range = EffectiveRange;

            foreach (EnemyController enemy in enemies)
            {
                if (!enemy.IsAlive) continue;
                if (enemy.IsHiddenStealth && !canSeeStealth) continue;
                if (Vector3.Distance(transform.position, enemy.transform.position) > range) continue;

                float score = Priority switch
                {
                    TargetPriority.Strongest => enemy.CurrentHealth,
                    TargetPriority.Weakest => -enemy.CurrentHealth,
                    _ => enemy.PathProgress
                };

                if (score > bestScore)
                {
                    bestScore = score;
                    bestTarget = enemy;
                }
            }

            return bestTarget;
        }

        private void Shoot(EnemyController target)
        {
            if (defenderRenderer != null)
            {
                defenderRenderer.flipX = target.transform.position.x < transform.position.x;
            }
            if (defenderAnimator != null)
            {
                defenderAnimator.SetTrigger("Attack");
            }
            if (AudioManager.Instance != null)
            {
                AudioManager.Instance.PlayShoot();
            }

            float perkDmg = PerkManager.Instance != null ? PerkManager.Instance.DamageMultiplier : 1f;
            float currentDamage = data.GetDamageAtLevel(CurrentLevel, ActiveBranch) * perkDmg;

            if (data.towerType == TowerType.Lightning)
            {
                FireChainLightning(target, currentDamage);
                return;
            }

            if (data.projectilePrefab == null)
            {
                target.TakeDamage(currentDamage, data.damageType);
                return;
            }

            Vector3 spawnPos = firePoint != null ? firePoint.position : transform.position + Vector3.up * 0.45f;
            GameObject projObj = Instantiate(data.projectilePrefab, spawnPos, Quaternion.identity);
            Projectile proj = projObj.GetComponent<Projectile>();
            if (proj != null)
            {
                proj.Initialize(target, data, currentDamage, ActiveBranch);
            }
        }

        private void FireChainLightning(EnemyController firstTarget, float baseDamage)
        {
            int maxChains = (ActiveBranch != null && ActiveBranch.overrideChainCount > 0)
                ? ActiveBranch.overrideChainCount
                : Mathf.Max(1, data.chainCount);

            var visited = new HashSet<EnemyController> { firstTarget };
            EnemyController curr = firstTarget;
            float dmg = baseDamage;

            ApplyLightningHit(curr, dmg);
            EnemyController[] all = FindObjectsByType<EnemyController>();

            for (int jump = 1; jump < maxChains; jump++)
            {
                EnemyController next = null;
                float minDist = data.chainRange;
                foreach (EnemyController e in all)
                {
                    if (!e.IsAlive || visited.Contains(e)) continue;
                    float d = Vector3.Distance(curr.transform.position, e.transform.position);
                    if (d < minDist) { minDist = d; next = e; }
                }
                if (next == null) break;
                visited.Add(next);
                dmg *= 0.85f;
                ApplyLightningHit(next, dmg);
                curr = next;
            }
        }

        private void ApplyLightningHit(EnemyController enemy, float dmg)
        {
            enemy.Reveal(2.5f);
            enemy.TakeDamage(dmg, DamageType.Magical);
            if (ActiveBranch != null && ActiveBranch.stunDuration > 0f && enemy.IsAlive && !enemy.IsBoss)
            {
                enemy.ApplyFreeze(ActiveBranch.stunDuration);
            }
        }

        private void OnDrawGizmosSelected()
        {
            if (data == null) return;
            Gizmos.color = Color.cyan;
            Gizmos.DrawWireSphere(transform.position, EffectiveRange);
        }
    }
}
