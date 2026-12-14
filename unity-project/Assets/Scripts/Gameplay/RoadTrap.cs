using UnityEngine;
using TowerDefense.Data;

namespace TowerDefense.Gameplay
{
    public class RoadTrap : MonoBehaviour
    {
        [SerializeField] private float triggerRadius = 0.8f;
        [SerializeField] private float damage = 25f;
        [SerializeField] private float slowPercent = 0.3f;
        [SerializeField] private float slowDuration = 2f;
        [SerializeField] private int maxCharges = 3;

        private float cooldown = 0f;

        private void Update()
        {
            if (cooldown > 0f)
            {
                cooldown -= Time.deltaTime;
                return;
            }

            EnemyController[] enemies = FindObjectsByType<EnemyController>(FindObjectsSortMode.None);
            foreach (EnemyController enemy in enemies)
            {
                if (!enemy.IsAlive) continue;
                if (Vector3.Distance(transform.position, enemy.transform.position) <= triggerRadius)
                {
                    enemy.TakeDamage(damage, DamageType.Physical);
                    if (slowPercent > 0f) enemy.ApplySlow(slowPercent, slowDuration);

                    maxCharges--;
                    cooldown = 0.5f;
                    if (maxCharges <= 0) Destroy(gameObject);
                    break;
                }
            }
        }
    }
}
