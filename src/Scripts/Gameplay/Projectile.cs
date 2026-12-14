using UnityEngine;
using TowerDefense.Data;

namespace TowerDefense.Gameplay
{
    public class Projectile : MonoBehaviour
    {
        private EnemyController target;
        private TowerData towerData;
        private float damage;
        private Vector3 lastTargetPos;

        public void Initialize(EnemyController targetEnemy, TowerData data, float dmg)
        {
            target = targetEnemy;
            towerData = data;
            damage = dmg;
            lastTargetPos = targetEnemy.transform.position;
        }

        private void Update()
        {
            if (target == null || !target.IsAlive)
            {
                // Spec: Projectile does not retarget if the target is already dead
                Destroy(gameObject);
                return;
            }

            lastTargetPos = target.transform.position;
            Vector3 dir = (lastTargetPos - transform.position).normalized;
            float step = towerData.projectileSpeed * Time.deltaTime;
            float dist = Vector3.Distance(transform.position, lastTargetPos);

            if (dist <= step)
            {
                OnHit();
                Destroy(gameObject);
            }
            else
            {
                transform.position += dir * step;
            }
        }

        private void OnHit()
        {
            if (towerData.impactVfxPrefab != null)
            {
                GameObject vfx = Instantiate(towerData.impactVfxPrefab, lastTargetPos, Quaternion.identity);
                Destroy(vfx, Mathf.Max(0.1f, towerData.impactVfxLifetime));
            }

            if (towerData.aoeRadius > 0f)
            {
                EnemyController[] enemies = FindObjectsOfType<EnemyController>();
                foreach (EnemyController enemy in enemies)
                {
                    if (!enemy.IsAlive) continue;
                    if (Vector3.Distance(lastTargetPos, enemy.transform.position) <= towerData.aoeRadius)
                    {
                        ApplyEffects(enemy);
                    }
                }
            }
            else
            {
                ApplyEffects(target);
            }
        }

        private void ApplyEffects(EnemyController enemy)
        {
            enemy.TakeDamage(damage, towerData.damageType);

            if (towerData.slowPercent > 0f && towerData.slowDuration > 0f)
            {
                enemy.ApplySlow(towerData.slowPercent, towerData.slowDuration);
            }

            if (towerData.poisonDps > 0f && towerData.poisonDuration > 0f)
            {
                enemy.ApplyPoison(towerData.poisonDps, towerData.poisonDuration);
            }
        }
    }
}
