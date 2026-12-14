using UnityEngine;
using TowerDefense.Data;

namespace TowerDefense.Gameplay
{
    public class PaladinUnit : MonoBehaviour
    {
        private Vector3 rallyPoint;
        private float maxHp = 120f;
        private float currentHp = 120f;
        private float damage = 16f;
        private float regenPerSec = 0f;
        private bool cleave = false;
        private float critChance = 0f;
        private float critMult = 2f;
        private float attackCooldown = 0f;
        private float respawnTimer = 0f;

        private SpriteRenderer sr;
        public EnemyController Target { get; private set; }
        public bool IsActive => respawnTimer <= 0f && currentHp > 0f;

        private void Awake()
        {
            sr = GetComponentInChildren<SpriteRenderer>();
        }

        public void Configure(Vector3 rally, float hp, float dmg, TowerBranchOption branch = null)
        {
            rallyPoint = rally;
            maxHp = hp * (branch != null ? branch.unitHpMult : 1f);
            currentHp = maxHp;
            damage = dmg;
            regenPerSec = branch != null ? branch.unitRegenPerSec : 0f;
            cleave = branch != null && branch.unitCleave;
            critChance = branch != null ? branch.critChance : 0f;
            critMult = branch != null ? branch.critMult : 2f;
        }

        public void ClearTarget() => Target = null;

        private void Update()
        {
            float dt = Time.deltaTime;
            if (attackCooldown > 0f) attackCooldown = Mathf.Max(0f, attackCooldown - dt);

            if (respawnTimer > 0f)
            {
                respawnTimer -= dt;
                if (respawnTimer <= 0f)
                {
                    currentHp = maxHp;
                    transform.position = rallyPoint;
                    if (sr != null) sr.enabled = true;
                }
                return;
            }

            if (regenPerSec > 0f && currentHp < maxHp)
                currentHp = Mathf.Min(maxHp, currentHp + regenPerSec * dt);

            if (Target != null && (!Target.IsAlive || Vector3.Distance(Target.transform.position, rallyPoint) > 2.8f))
            {
                if (Target.BlockedBy == this) Target.BlockedBy = null;
                Target = null;
            }

            // Acquire unblocked enemy first, otherwise ASSIST blocked enemy so no Knight stands idle!
            if (Target == null)
            {
                EnemyController bestUnblocked = null;
                EnemyController bestAny = null;
                float minU = 2.4f, minA = 2.4f;
                foreach (EnemyController e in FindObjectsByType<EnemyController>())
                {
                    if (!e.IsAlive) continue;
                    float d = Vector3.Distance(e.transform.position, rallyPoint);
                    if (d < minA) { minA = d; bestAny = e; }
                    if ((e.BlockedBy == null || e.BlockedBy == this) && d < minU) { minU = d; bestUnblocked = e; }
                }
                EnemyController chosen = bestUnblocked != null ? bestUnblocked : bestAny;
                if (chosen != null)
                {
                    Target = chosen;
                    if (chosen.BlockedBy == null) chosen.BlockedBy = this;
                }
            }

            Vector3 dest = Target != null
                ? Target.transform.position + new Vector3(transform.position.x <= Target.transform.position.x ? -0.35f : 0.35f, 0f, 0f)
                : rallyPoint;

            Vector3 delta = dest - transform.position;
            if (sr != null && Target != null) sr.flipX = Target.transform.position.x < transform.position.x;
            if (delta.magnitude > 0.08f)
                transform.position += delta.normalized * Mathf.Min(delta.magnitude, 2.6f * dt);

            // Melee range (0.95) > Enemy block distance (0.7) => zero deadlock, null-safe combat!
            if (Target != null && Target.IsAlive && Vector3.Distance(Target.transform.position, transform.position) <= 0.95f)
            {
                if (attackCooldown <= 0f)
                {
                    attackCooldown = 0.78f;
                    EnemyController foe = Target;
                    float dmg = (critChance > 0f && Random.value < critChance) ? damage * critMult : damage;

                    if (cleave)
                    {
                        foreach (EnemyController e in FindObjectsByType<EnemyController>())
                            if (e.IsAlive && Vector3.Distance(e.transform.position, transform.position) <= 1.25f)
                                e.TakeDamage(dmg, DamageType.Physical);
                    }
                    else
                    {
                        foe.TakeDamage(dmg, DamageType.Physical);
                    }

                    // Enemy strikes back ONLY if still alive (prevents null-deref crash!)
                    if (foe != null && foe.IsAlive)
                    {
                        currentHp -= foe.IsBoss ? 42f : 12f;
                        if (currentHp <= 0f)
                        {
                            if (foe.BlockedBy == this) foe.BlockedBy = null;
                            Target = null;
                            respawnTimer = 6.5f;
                            if (sr != null) sr.enabled = false;
                        }
                    }
                }
            }
        }
    }
}
