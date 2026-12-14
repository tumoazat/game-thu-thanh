using UnityEngine;
using TowerDefense.Core;
using TowerDefense.Data;

namespace TowerDefense.Gameplay
{
    public class Projectile : MonoBehaviour
    {
        private EnemyController target;
        private TowerData towerData;
        private TowerBranchOption branch;
        private float damage;
        private Vector3 lastTargetPos;

        public void Initialize(EnemyController targetEnemy, TowerData data, float dmg, TowerBranchOption activeBranch = null)
        {
            target = targetEnemy;
            towerData = data;
            branch = activeBranch;
            damage = dmg;
            lastTargetPos = targetEnemy.transform.position;
            OrientToward(lastTargetPos);
        }

        private void Update()
        {
            if (target == null || !target.IsAlive)
            {
                Destroy(gameObject);
                return;
            }

            lastTargetPos = target.transform.position;
            OrientToward(lastTargetPos);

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

        private void OrientToward(Vector3 destination)
        {
            Vector3 dir = destination - transform.position;
            if (dir.sqrMagnitude > 0.0001f)
            {
                float angle = Mathf.Atan2(dir.y, dir.x) * Mathf.Rad2Deg;
                transform.rotation = Quaternion.Euler(0f, 0f, angle);
            }
        }

        private void OnHit()
        {
            if (towerData.impactVfxPrefab != null)
            {
                GameObject vfx = Instantiate(towerData.impactVfxPrefab, lastTargetPos, Quaternion.identity);
                Destroy(vfx, Mathf.Max(0.15f, towerData.impactVfxLifetime));
            }
            AudioManager.Instance?.PlayHit();

            float aoeRadius = (branch != null && branch.overrideAoeRadius > 0f)
                ? branch.overrideAoeRadius
                : towerData.aoeRadius * (branch != null ? branch.aoeMult : 1f);

            if (aoeRadius > 0f)
            {
                EnemyController[] enemies = FindObjectsByType<EnemyController>();
                bool primaryPoisoned = target != null && target.IsPoisoned;
                foreach (EnemyController enemy in enemies)
                {
                    if (!enemy.IsAlive) continue;
                    if (Vector3.Distance(lastTargetPos, enemy.transform.position) <= aoeRadius)
                        ApplyEffects(enemy, primaryPoisoned);
                }

                // Cannon Cluster Bombs Lv.3
                if (branch != null && branch.clusterBombs)
                {
                    for (int k = 0; k < 2; k++)
                    {
                        Vector3 cPos = lastTargetPos + new Vector3(Random.Range(-1.2f, 1.2f), Random.Range(-1f, 1f), 0f);
                        foreach (EnemyController enemy in enemies)
                        {
                            if (enemy.IsAlive && Vector3.Distance(cPos, enemy.transform.position) <= 1.0f)
                                enemy.TakeDamage(damage * 0.45f, DamageType.Physical);
                        }
                    }
                }
            }
            else if (target != null && target.IsAlive)
            {
                ApplyEffects(target, false);
            }
        }

        private void ApplyEffects(EnemyController enemy, bool spreadPoisonFromBlast)
        {
            float finalDamage = damage;

            // Sniper Crit Lv.3
            if (branch != null && branch.critChance > 0f && Random.value < branch.critChance)
                finalDamage *= branch.critMult;

            // Elemental Synergy 1: Ice + Cannon = Shatter (+50%)
            if (towerData.towerType == TowerType.Cannon && (enemy.IsSlowed || enemy.IsFrozen))
            {
                finalDamage *= 1.5f;
                QuestManager.Instance?.RecordShatterCombo();
            }

            if (branch != null && branch.shredArmor) enemy.ApplyArmorShred(0.35f);
            if (branch != null && branch.plagueSpread) enemy.TagPlague();

            enemy.TakeDamage(finalDamage, towerData.damageType);

            if (spreadPoisonFromBlast && towerData.towerType == TowerType.Cannon)
                enemy.ApplyPoison(7f, 3f);

            if (towerData.slowPercent > 0f && towerData.slowDuration > 0f)
            {
                enemy.ApplySlow(towerData.slowPercent, towerData.slowDuration);
                if (branch != null && branch.freezeChance > 0f && Random.value < branch.freezeChance)
                    enemy.ApplyFreeze(branch.freezeDuration);
            }

            if (towerData.poisonDps > 0f && towerData.poisonDuration > 0f)
            {
                float pMult = branch != null ? branch.poisonMult : 1f;
                enemy.ApplyPoison(towerData.poisonDps * pMult, towerData.poisonDuration);
            }
        }
    }
}
