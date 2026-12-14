using UnityEngine;

namespace TowerDefense.Data
{
    public enum EnemyType
    {
        Normal, // Thường
        Fast,   // Nhanh
        Armored,// Thép
        Healer, // Chữa
        Boss    // Boss
    }

    [CreateAssetMenu(fileName = "NewEnemyData", menuName = "Tower Defense/Enemy Data")]
    public class EnemyData : ScriptableObject
    {
        [Header("Identity")]
        public string enemyId = "normal";
        public string displayName = "Thường";
        public EnemyType enemyType = EnemyType.Normal;

        [Header("Stats")]
        public float maxHealth = 30f;
        public float moveSpeed = 1.0f;
        public int goldReward = 5;
        public int livesDamage = 1; // Boss: 5

        [Header("Special")]
        [Range(0f, 1f)] public float physicalDamageReduction = 0f; // Armored: 0.3 (30%)
        public float healAmount = 0f;   // Healer: e.g. 5 HP
        public float healRadius = 0f;   // Healer: e.g. 2.5
        public float healInterval = 2f; // Healer: every 2s

        [Header("Prefabs")]
        public GameObject enemyPrefab;
    }
}
