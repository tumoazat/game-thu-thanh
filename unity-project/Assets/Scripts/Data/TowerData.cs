using System;
using UnityEngine;

namespace TowerDefense.Data
{
    public enum TowerType
    {
        Archer,    // Cung thủ
        Cannon,    // Pháo đài (AoE)
        Ice,       // Tháp băng (Slow)
        Poison,    // Tháp độc (DoT)
        Lightning, // Tháp sét (Chain Lightning — mở khóa 20 Ngọc)
        Paladin,   // Doanh trại Hiệp sĩ (Chặn đường — mở khóa 25 Ngọc)
        Mine       // Mỏ vàng (+16g / 7s)
    }

    public enum DamageType
    {
        Physical,
        Magical
    }

    [Serializable]
    public class TowerBranchOption
    {
        public string branchId;
        public string displayName;
        public string description;
        public float damageMult = 1f;
        public float rangeMult = 1f;
        public float fireRateMult = 1f;
        public float aoeMult = 1f;
        public float overrideAoeRadius = 0f;
        public float critChance = 0f;
        public float critMult = 2f;
        public bool clusterBombs = false;
        public float freezeChance = 0f;
        public float freezeDuration = 0f;
        public bool shredArmor = false;
        public bool plagueSpread = false;
        public float poisonMult = 1f;
        public int overrideChainCount = 0;
        public float stunDuration = 0f;
        public float unitHpMult = 1f;
        public float unitRegenPerSec = 0f;
        public bool unitCleave = false;
    }

    [CreateAssetMenu(fileName = "NewTowerData", menuName = "Tower Defense/Tower Data")]
    public class TowerData : ScriptableObject
    {
        [Header("Identity")]
        public string towerId = "archer";
        public string displayName = "Cung Thủ";
        public TowerType towerType = TowerType.Archer;
        public DamageType damageType = DamageType.Physical;

        [Header("Economy & Unlock")]
        public int buildCost = 50;
        public int unlockGems = 0; // 20 = Lightning, 25 = Paladin
        public int maxLevel = 3;
        public float upgradeCostMultiplier = 1.25f;
        public float upgradeDamageMultiplier = 1.4f;
        [Range(0f, 1f)] public float sellRefundRatio = 0.6f;

        [Header("Combat Stats")]
        public float damage = 14f;
        public float fireRate = 1.25f;
        public float range = 4.2f;
        public float projectileSpeed = 12f;

        [Header("Special Effects")]
        public float aoeRadius = 0f;
        [Range(0f, 1f)] public float slowPercent = 0f;
        public float slowDuration = 0f;
        public float poisonDps = 0f;
        public float poisonDuration = 0f;
        public int chainCount = 0;       // Lightning: 3
        public float chainRange = 3.2f;  // Lightning jump radius
        public int paladinCount = 2;     // Paladin Barracks
        public float paladinBaseHp = 120f;

        [Header("Level 3 Specialization Branches")]
        public TowerBranchOption[] level3Branches;

        [Header("Prefabs & VFX")]
        public GameObject towerPrefab;
        public GameObject projectilePrefab;
        public GameObject impactVfxPrefab;
        public float impactVfxLifetime = 0.5f;

        public int GetUpgradeCost(int currentLevel)
        {
            return Mathf.RoundToInt(buildCost * Mathf.Pow(upgradeCostMultiplier, currentLevel));
        }

        public float GetDamageAtLevel(int level, TowerBranchOption branch = null)
        {
            float dmg = damage * Mathf.Pow(upgradeDamageMultiplier, Mathf.Max(0, level - 1));
            return branch != null ? dmg * branch.damageMult : dmg;
        }
    }
}
