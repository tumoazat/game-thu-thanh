using System;
using UnityEngine;
using TowerDefense.Core;
using TowerDefense.Data;

namespace TowerDefense.Gameplay
{
    public class EnemyController : MonoBehaviour
    {
        private EnemyData data;
        private Transform[] waypoints;
        private int waypointIndex = 0;
        private float maxHealth;
        private float currentHealth;
        private Action onRemoved;
        private bool isDead = false;

        // Status effects
        private float slowPercent = 0f;
        private float slowTimer = 0f;
        private float poisonDps = 0f;
        private float poisonTimer = 0f;
        private float healTimer = 0f;

        public bool IsAlive => !isDead && currentHealth > 0f;

        public float PathProgress
        {
            get
            {
                if (waypoints == null || waypoints.Length == 0) return 0f;
                if (waypointIndex >= waypoints.Length) return waypoints.Length;

                float distToNext = Vector3.Distance(transform.position, waypoints[waypointIndex].position);
                return waypointIndex - distToNext * 0.01f;
            }
        }

        public void Initialize(EnemyData enemyData, Transform[] pathWaypoints, int waveNumber, Action onRemovedCallback)
        {
            data = enemyData;
            waypoints = pathWaypoints;
            onRemoved = onRemovedCallback;
            waypointIndex = 0;
            isDead = false;

            slowPercent = 0f;
            slowTimer = 0f;
            poisonDps = 0f;
            poisonTimer = 0f;
            healTimer = 0f;

            float multiplier = 1f + 0.15f * Mathf.Max(0, waveNumber - 1);
            maxHealth = data.maxHealth * multiplier;
            currentHealth = maxHealth;
        }

        private void Update()
        {
            if (isDead || waypoints == null || waypointIndex >= waypoints.Length) return;

            UpdateStatusEffects();
            UpdateHealerAura();

            float effectiveSpeed = data.moveSpeed * (1f - slowPercent);
            Transform target = waypoints[waypointIndex];
            Vector3 dir = (target.position - transform.position).normalized;
            transform.position += dir * (effectiveSpeed * Time.deltaTime);

            if (Vector3.Distance(transform.position, target.position) <= 0.1f)
            {
                waypointIndex++;
                if (waypointIndex >= waypoints.Length)
                {
                    ReachBase();
                }
            }
        }

        private void UpdateStatusEffects()
        {
            if (slowTimer > 0f)
            {
                slowTimer -= Time.deltaTime;
                if (slowTimer <= 0f)
                {
                    slowPercent = 0f;
                }
            }

            if (poisonTimer > 0f)
            {
                poisonTimer -= Time.deltaTime;
                TakeDamage(poisonDps * Time.deltaTime, DamageType.Magical);
                if (poisonTimer <= 0f)
                {
                    poisonDps = 0f;
                }
            }
        }

        private void UpdateHealerAura()
        {
            if (data.enemyType != EnemyType.Healer || data.healAmount <= 0f) return;

            healTimer += Time.deltaTime;
            if (healTimer >= data.healInterval)
            {
                healTimer = 0f;
                EnemyController[] enemies = FindObjectsOfType<EnemyController>();
                foreach (EnemyController other in enemies)
                {
                    if (!other.IsAlive) continue;
                    if (Vector3.Distance(transform.position, other.transform.position) <= data.healRadius)
                    {
                        other.Heal(data.healAmount);
                    }
                }
            }
        }

        public void TakeDamage(float amount, DamageType damageType = DamageType.Physical)
        {
            if (isDead) return;

            float finalDamage = amount;
            if (damageType == DamageType.Physical && data.physicalDamageReduction > 0f)
            {
                finalDamage *= (1f - data.physicalDamageReduction);
            }

            currentHealth -= finalDamage;
            if (currentHealth <= 0f)
            {
                Die();
            }
        }

        public void Heal(float amount)
        {
            if (isDead || amount <= 0f) return;
            currentHealth = Mathf.Min(maxHealth, currentHealth + amount);
        }

        public void ApplySlow(float percent, float duration)
        {
            if (isDead || percent <= 0f || duration <= 0f) return;
            slowPercent = Mathf.Max(slowPercent, percent);
            slowTimer = Mathf.Max(slowTimer, duration);
        }

        public void ApplyPoison(float dps, float duration)
        {
            if (isDead || dps <= 0f || duration <= 0f) return;
            poisonDps = Mathf.Max(poisonDps, dps);
            poisonTimer = Mathf.Max(poisonTimer, duration);
        }

        private void Die()
        {
            isDead = true;
            if (EconomyManager.Instance != null)
            {
                EconomyManager.Instance.AddGold(data.goldReward);
            }
            onRemoved?.Invoke();
            Destroy(gameObject);
        }

        private void ReachBase()
        {
            isDead = true;
            if (EconomyManager.Instance != null)
            {
                EconomyManager.Instance.LoseLives(data.livesDamage);
            }
            onRemoved?.Invoke();
            Destroy(gameObject);
        }
    }
}
