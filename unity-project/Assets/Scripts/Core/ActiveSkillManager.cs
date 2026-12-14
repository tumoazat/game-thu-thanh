using UnityEngine;
using TowerDefense.Data;
using TowerDefense.Gameplay;

namespace TowerDefense.Core
{
    public class ActiveSkillManager : MonoBehaviour
    {
        public static ActiveSkillManager Instance { get; private set; }

        [Header("Arrow Rain")]
        [SerializeField] private float arrowRainCooldown = 20f;
        [SerializeField] private float arrowRainDamage = 40f;
        [SerializeField] private float arrowRainRadius = 2.5f;

        [Header("Frost Nova")]
        [SerializeField] private float frostNovaCooldown = 25f;
        [SerializeField] private float frostNovaSlow = 0.6f;
        [SerializeField] private float frostNovaDuration = 4f;

        private float arrowRainTimer = 0f;
        private float frostNovaTimer = 0f;

        public bool CanUseArrowRain => arrowRainTimer <= 0f;
        public bool CanUseFrostNova => frostNovaTimer <= 0f;

        private void Awake()
        {
            if (Instance != null && Instance != this)
            {
                Destroy(gameObject);
                return;
            }
            Instance = this;
        }

        private void Update()
        {
            if (arrowRainTimer > 0f) arrowRainTimer -= Time.deltaTime;
            if (frostNovaTimer > 0f) frostNovaTimer -= Time.deltaTime;
        }

        public bool TriggerArrowRain(Vector3 targetPos)
        {
            if (!CanUseArrowRain) return false;

            arrowRainTimer = arrowRainCooldown;
            EnemyController[] enemies = FindObjectsByType<EnemyController>(FindObjectsSortMode.None);
            foreach (EnemyController enemy in enemies)
            {
                if (enemy.IsAlive && Vector3.Distance(targetPos, enemy.transform.position) <= arrowRainRadius)
                {
                    enemy.TakeDamage(arrowRainDamage, DamageType.Physical);
                }
            }
            return true;
        }

        public bool TriggerFrostNova()
        {
            if (!CanUseFrostNova) return false;

            frostNovaTimer = frostNovaCooldown;
            EnemyController[] enemies = FindObjectsByType<EnemyController>(FindObjectsSortMode.None);
            foreach (EnemyController enemy in enemies)
            {
                if (enemy.IsAlive)
                {
                    enemy.ApplySlow(frostNovaSlow, frostNovaDuration);
                }
            }
            return true;
        }
    }
}
