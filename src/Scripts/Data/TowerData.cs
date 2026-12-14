using UnityEngine;

namespace TowerDefense.Data
{
    public enum TowerType
    {
        Archer,  // Cung thủ
        Cannon,  // Pháo (AoE)
        Ice,     // Băng (Slow)
        Poison   // Độc (DoT)
    }

    public enum DamageType
    {
        Physical,
        Magical
    }

    [CreateAssetMenu(fileName = "NewTowerData", menuName = "Tower Defense/Tower Data")]
    public class TowerData : ScriptableObject
    {
        [Header("Identity")]
        public string towerId = "archer";
        public string displayName = "Cung thủ";
        public TowerType towerType = TowerType.Archer;
        public DamageType damageType = DamageType.Physical;

        [Header("Economy & Upgrades")]
        public int buildCost = 50;
        public int maxLevel = 3;
        public float upgradeCostMultiplier = 1.25f; // 1.0 - 1.5x base cost
        public float upgradeDamageMultiplier = 1.4f; // +40% per level
        [Range(0f, 1f)] public float sellRefundRatio = 0.6f; // 60%

        [Header("Combat Stats")]
        public float damage = 10f;
        public float fireRate = 1.0f;
        public float range = 4.0f;
        public float projectileSpeed = 12f;

        [Header("Special Effects")]
        public float aoeRadius = 0f;           // Cannon: 1.0
        [Range(0f, 1f)] public float slowPercent = 0f; // Ice: 0.4
        public float slowDuration = 0f;        // Ice: 1.5s
        public float poisonDps = 0f;           // Poison: 6/s
        public float poisonDuration = 0f;      // Poison: 3s

        [Header("Prefabs & VFX")]
        public GameObject towerPrefab;
        public GameObject projectilePrefab;
        public GameObject impactVfxPrefab;
        public float impactVfxLifetime = 0.6f;

        public int GetUpgradeCost(int currentLevel)
        {
            return Mathf.RoundToInt(buildCost * Mathf.Pow(upgradeCostMultiplier, currentLevel));
        }

        public float GetDamageAtLevel(int level)
        {
            return damage * Mathf.Pow(upgradeDamageMultiplier, Mathf.Max(0, level - 1));
        }
    }
}
