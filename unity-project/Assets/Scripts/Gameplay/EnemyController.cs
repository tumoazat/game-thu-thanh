using System;
using System.Collections;
using UnityEngine;
using TowerDefense.Core;
using TowerDefense.Data;

namespace TowerDefense.Gameplay
{
    public class EnemyController : MonoBehaviour
    {
        public static event Action<EnemyController> OnBossHealthUpdated;

        private EnemyData data;
        private Transform[] waypoints;
        private int waypointIndex = 0;
        private float maxHealth;
        private float currentHealth;
        private int waveNumber = 1;
        private Action onRemoved;
        private bool isDead = false;

        private SpriteRenderer spriteRenderer;
        private Animator animator;

        // Status effects & Tactical Movesets
        private float slowPercent = 0f;
        private float slowTimer = 0f;
        private float freezeTimer = 0f;
        private float hasteTimer = 0f;
        private float dashTimer = 0f;
        private bool dashUsed = false;
        private bool blinkUsed = false;
        private float shieldTimer = 0f;
        private float shieldCd = 3.5f;
        private float hexCd = 4.5f;
        private float armorShred = 0f;
        private float poisonDps = 0f;
        private float poisonTimer = 0f;
        private bool plagueTagged = false;
        private float revealedTimer = 0f;
        private float healTimer = 0f;
        private float shamanTimer = 0f;

        // Boss 3-phase moveset
        private bool bossPhase1Triggered = false;
        private bool bossEnraged = false;
        private float bossSkillTimer = 5.5f;

        // Paladin blocking reference
        public PaladinUnit BlockedBy { get; set; }

        public bool IsAlive => !isDead && currentHealth > 0f;
        public float CurrentHealth => currentHealth;
        public float MaxHealth => maxHealth;
        public bool IsBoss => data != null && data.enemyType == EnemyType.Boss;
        public bool IsEnraged => bossEnraged;
        public bool IsSlowed => slowTimer > 0f && slowPercent > 0f;
        public bool IsFrozen => freezeTimer > 0f;
        public bool IsPoisoned => poisonTimer > 0f && poisonDps > 0f;
        public bool IsStealth => data != null && data.isStealth;
        public bool IsHiddenStealth => IsStealth && revealedTimer <= 0f && !IsSlowed && !IsPoisoned;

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

        private void Awake()
        {
            spriteRenderer = GetComponentInChildren<SpriteRenderer>();
            animator = GetComponentInChildren<Animator>();
        }

        public void Initialize(EnemyData enemyData, Transform[] pathWaypoints, int wave, Action onRemovedCallback, int startWaypoint = 0, float hpScale = 1f)
        {
            data = enemyData;
            waypoints = pathWaypoints;
            waveNumber = wave;
            onRemoved = onRemovedCallback;
            waypointIndex = startWaypoint;
            isDead = false;
            BlockedBy = null;

            slowPercent = 0f; slowTimer = 0f; freezeTimer = 0f;
            hasteTimer = 0f; dashTimer = 0f; dashUsed = false; blinkUsed = false;
            shieldTimer = 0f; shieldCd = UnityEngine.Random.Range(3f, 5f);
            hexCd = 4.5f; armorShred = 0f;
            poisonDps = 0f; poisonTimer = 0f; plagueTagged = false;
            revealedTimer = 0f; healTimer = 0f; shamanTimer = 0f;
            bossPhase1Triggered = false; bossEnraged = false; bossSkillTimer = 5.5f;

            float waveRate = IsBoss ? 0.20f : 0.26f;
            float multiplier = (1f + waveRate * Mathf.Max(0, wave - 1)) * hpScale;
            maxHealth = data.maxHealth * multiplier;
            currentHealth = maxHealth;

            if (IsBoss)
            {
                AudioManager.Instance?.PlayBossSpawn();
                OnBossHealthUpdated?.Invoke(this);
            }
        }

        private void Update()
        {
            if (isDead || waypoints == null || waypointIndex >= waypoints.Length) return;

            UpdateTimers();
            UpdateMovesets();
            UpdateVisualTint();

            if (BlockedBy != null && (!BlockedBy.IsActive || BlockedBy.Target != this))
            {
                BlockedBy = null;
            }
            if (BlockedBy != null && Vector3.Distance(transform.position, BlockedBy.transform.position) <= 0.7f)
            {
                return;
            }

            float hasteMult = (hasteTimer > 0f ? 1.45f : 1f) * (dashTimer > 0f ? 2.2f : 1f);
            float effectiveSpeed = freezeTimer > 0f ? 0f : data.moveSpeed * (1f - slowPercent) * hasteMult;
            Transform target = waypoints[waypointIndex];
            Vector3 dir = (target.position - transform.position).normalized;
            transform.position += dir * (effectiveSpeed * Time.deltaTime);

            if (spriteRenderer != null && Mathf.Abs(dir.x) > 0.05f)
            {
                spriteRenderer.flipX = dir.x < 0f;
            }

            if (Vector3.Distance(transform.position, target.position) <= 0.12f)
            {
                waypointIndex++;
                if (waypointIndex >= waypoints.Length) ReachBase();
            }
        }

        private void UpdateTimers()
        {
            float dt = Time.deltaTime;
            if (revealedTimer > 0f) revealedTimer -= dt;
            if (freezeTimer > 0f) freezeTimer -= dt;
            if (hasteTimer > 0f) hasteTimer -= dt;
            if (dashTimer > 0f) dashTimer -= dt;
            if (shieldTimer > 0f) shieldTimer -= dt;
            if (slowTimer > 0f) { slowTimer -= dt; if (slowTimer <= 0f) slowPercent = 0f; }
            if (poisonTimer > 0f)
            {
                poisonTimer -= dt;
                TakeDamage(poisonDps * dt, DamageType.Magical, triggerHitAnim: false);
                if (poisonTimer <= 0f) poisonDps = 0f;
            }
        }

        private void UpdateMovesets()
        {
            float dt = Time.deltaTime;

            // 1. Armored Shield Wall (75% phys reduction for 2s every 5.5s)
            if (data.canShield && !IsFrozen)
            {
                shieldCd -= dt;
                if (shieldCd <= 0f) { shieldCd = 5.5f; shieldTimer = 2.0f; }
            }

            // 2. Healer Aura + Cleanse
            if (data.healAmount > 0f)
            {
                healTimer += dt;
                if (healTimer >= data.healInterval)
                {
                    healTimer = 0f;
                    foreach (EnemyController other in FindObjectsByType<EnemyController>())
                    {
                        if (!other.IsAlive) continue;
                        if (Vector3.Distance(transform.position, other.transform.position) <= data.healRadius)
                        {
                            other.Heal(data.healAmount);
                            if (data.canCleanse) other.Cleanse();
                        }
                    }
                }
            }

            // 3. Shaman Haste + Tower Hex (-50% fire rate for 3s)
            if (data.hasteBuff > 0f)
            {
                shamanTimer += dt;
                if (shamanTimer >= data.hasteInterval)
                {
                    shamanTimer = 0f;
                    foreach (EnemyController other in FindObjectsByType<EnemyController>())
                    {
                        if (other.IsAlive && Vector3.Distance(transform.position, other.transform.position) <= data.hasteRadius)
                            other.ApplyHaste(2.5f);
                    }
                }
            }
            if (data.canHexTower && !IsFrozen)
            {
                hexCd -= dt;
                if (hexCd <= 0f) { hexCd = 6.5f; DebuffNearestTower(hexDur: 3.0f, stunDur: 0f, maxRange: 4.5f); }
            }

            // 4. Boss 3-Phase Moveset (75% Summon+Haste, 45% Enrage+Summon+Stun, Periodic Fire Breath)
            if (IsBoss)
            {
                if (!bossPhase1Triggered && currentHealth <= maxHealth * 0.75f)
                {
                    bossPhase1Triggered = true;
                    foreach (EnemyController other in FindObjectsByType<EnemyController>())
                        if (other.IsAlive) other.ApplyHaste(3.0f);
                }
                if (!bossEnraged && currentHealth <= maxHealth * 0.45f)
                {
                    bossEnraged = true;
                    DebuffNearestTower(hexDur: 0f, stunDur: 2.5f, maxRange: 5.5f);
                }
                bossSkillTimer -= dt;
                if (bossSkillTimer <= 0f)
                {
                    bossSkillTimer = bossEnraged ? 5.2f : 6.8f;
                    DebuffNearestTower(hexDur: 0f, stunDur: 2.2f, maxRange: 5.0f);
                }
            }
        }

        private void DebuffNearestTower(float hexDur, float stunDur, float maxRange)
        {
            TowerController closest = null;
            float minD = maxRange;
            foreach (TowerController tc in FindObjectsByType<TowerController>())
            {
                if (tc.Data == null || tc.Data.towerType == TowerType.Mine) continue;
                float d = Vector3.Distance(transform.position, tc.transform.position);
                if (d < minD) { minD = d; closest = tc; }
            }
            if (closest != null)
            {
                if (stunDur > 0f) closest.ApplyStun(stunDur);
                if (hexDur > 0f) closest.ApplyHex(hexDur);
            }
        }

        private void UpdateVisualTint()
        {
            if (spriteRenderer == null) return;
            Color c = IsFrozen ? new Color(0.45f, 0.88f, 1f)
                    : IsSlowed ? new Color(0.65f, 0.88f, 1f)
                    : IsPoisoned ? new Color(0.65f, 1f, 0.65f)
                    : Color.white;
            c.a = IsHiddenStealth ? 0.35f : 1f;
            spriteRenderer.color = c;
        }

        public void TakeDamage(float amount, DamageType damageType = DamageType.Physical, bool triggerHitAnim = true)
        {
            if (isDead) return;

            float finalDamage = amount;
            if (damageType == DamageType.Physical)
            {
                float armor = shieldTimer > 0f ? 0.75f : data.physicalDamageReduction;
                finalDamage *= (1f - Mathf.Max(0f, armor - armorShred));
            }
            else if (damageType == DamageType.Magical && data.magicDamageReduction > 0f)
            {
                finalDamage *= (1f - data.magicDamageReduction);
            }

            currentHealth -= finalDamage;
            if (IsBoss) OnBossHealthUpdated?.Invoke(this);

            // 5. Fast Imp Dash at <60% HP
            if (data.canDash && !dashUsed && currentHealth > 0f && currentHealth <= maxHealth * 0.6f)
            {
                dashUsed = true;
                dashTimer = 1.0f;
            }

            // 6. Stealth/Phantom Blink forward along path at <70% HP
            if (data.canBlink && !blinkUsed && currentHealth > 0f && currentHealth <= maxHealth * 0.7f && waypoints != null && waypointIndex < waypoints.Length)
            {
                blinkUsed = true;
                Vector3 toWp = waypoints[waypointIndex].position - transform.position;
                float step = Mathf.Min(1.6f, Mathf.Max(0f, toWp.magnitude - 0.2f));
                if (step > 0.25f)
                {
                    transform.position += toWp.normalized * step;
                    if (BlockedBy != null) { BlockedBy.ClearTarget(); BlockedBy = null; }
                }
            }

            if (currentHealth <= 0f) Die();
            else if (triggerHitAnim && animator != null && HasTrigger(animator, "Hit")) animator.SetTrigger("Hit");
        }

        public void Heal(float amount) { if (!isDead && amount > 0f) currentHealth = Mathf.Min(maxHealth, currentHealth + amount); }
        public void Cleanse() { slowPercent = 0f; slowTimer = 0f; poisonDps = 0f; poisonTimer = 0f; }
        public void ApplyHaste(float duration) { hasteTimer = Mathf.Max(hasteTimer, duration); }
        public void Reveal(float duration) { revealedTimer = Mathf.Max(revealedTimer, duration); }
        public void ApplyFreeze(float duration) { if (!isDead && !IsBoss) freezeTimer = Mathf.Max(freezeTimer, duration); }
        public void ApplyArmorShred(float amount) { armorShred = Mathf.Max(armorShred, amount); }
        public void TagPlague() { plagueTagged = true; }
        public void ApplySlow(float percent, float duration) { if (!isDead && percent > 0f) { slowPercent = Mathf.Max(slowPercent, percent); slowTimer = Mathf.Max(slowTimer, duration); Reveal(2.5f); } }
        public void ApplyPoison(float dps, float duration) { if (!isDead && dps > 0f) { poisonDps = Mathf.Max(poisonDps, dps); poisonTimer = Mathf.Max(poisonTimer, duration); Reveal(3.0f); } }

        private void Die()
        {
            isDead = true;
            if (BlockedBy != null) { BlockedBy.ClearTarget(); BlockedBy = null; }
            if (IsBoss) OnBossHealthUpdated?.Invoke(null);

            if (EconomyManager.Instance != null)
            {
                int bonus = PerkManager.Instance != null ? PerkManager.Instance.BonusGoldPerKill : 0;
                EconomyManager.Instance.AddGold(data.goldReward + bonus);
            }
            QuestManager.Instance?.RecordEnemyKill();
            AudioManager.Instance?.PlayEnemyDeath();

            // 7. Golem Earthquake Slam on Death
            if (data.canEarthquakeSlam)
            {
                DebuffNearestTower(hexDur: 0f, stunDur: 1.5f, maxRange: 3.5f);
            }

            // Plague Lv.3 Spread
            if (plagueTagged)
            {
                foreach (EnemyController other in FindObjectsByType<EnemyController>())
                {
                    if (other.IsAlive && other != this && Vector3.Distance(transform.position, other.transform.position) <= 2.0f)
                    {
                        other.ApplyPoison(9f, 3.5f);
                        other.TagPlague();
                    }
                }
            }

            // Splitter / Golem Split on Death
            if (data.splitOnDeath && data.splitChildData != null && data.splitChildData.enemyPrefab != null)
            {
                for (int i = 0; i < data.splitCount; i++)
                {
                    Vector3 offset = new Vector3(i == 0 ? -0.3f : 0.3f, 0f, 0f);
                    GameObject childObj = Instantiate(data.splitChildData.enemyPrefab, transform.position + offset, Quaternion.identity);
                    EnemyController child = childObj.GetComponent<EnemyController>();
                    child?.Initialize(data.splitChildData, waypoints, waveNumber, null, waypointIndex, 0.72f);
                }
            }

            onRemoved?.Invoke();
            if (animator != null && HasTrigger(animator, "Die"))
            {
                animator.SetTrigger("Die");
                StartCoroutine(DestroyAfterDelay(0.45f));
            }
            else Destroy(gameObject);
        }

        private IEnumerator DestroyAfterDelay(float delay) { yield return new WaitForSeconds(delay); Destroy(gameObject); }

        private void ReachBase()
        {
            isDead = true;
            if (BlockedBy != null) { BlockedBy.ClearTarget(); BlockedBy = null; }
            if (IsBoss) OnBossHealthUpdated?.Invoke(null);
            EconomyManager.Instance?.LoseLives(data.livesDamage);
            onRemoved?.Invoke();
            Destroy(gameObject);
        }

        private static bool HasTrigger(Animator anim, string paramName)
        {
            foreach (AnimatorControllerParameter p in anim.parameters)
                if (p.type == AnimatorControllerParameterType.Trigger && p.name == paramName) return true;
            return false;
        }
    }
}
