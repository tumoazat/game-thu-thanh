using UnityEngine;

namespace TowerDefense.Data
{
    public enum EnemyType
    {
        Normal,   // Goblin
        Fast,     // Tiểu Quỷ (Lướt <60% HP)
        Armored,  // Hiệp Sĩ Thép (Dựng Khiên 75%)
        Healer,   // Pháp Sư Hồi Máu (Hồi máu + Giải độc)
        Stealth,  // Bóng Ma Tàng Hình (Tàng hình + Tốc biến)
        Splitter, // Quái Tách Đôi (Chết tách 2 Tiểu Quỷ)
        Shaman,   // Pháp Sư Nguyền (Tăng tốc + Nguyền tháp -50% tốc bắn)
        Golem,    // Người Đá Khổng Lồ (Giáp cao + Dậm đất choáng tháp + Tách 2 Goblin)
        Phantom,  // Kỵ Sĩ Bóng Tối (Nhanh + Tàng hình + Tốc biến + Kháng phép)
        Boss      // Rồng Chúa (3 pha: 75% gọi quân, 45% cuồng nộ, khạc lửa choáng tháp)
    }

    [CreateAssetMenu(fileName = "NewEnemyData", menuName = "Tower Defense/Enemy Data")]
    public class EnemyData : ScriptableObject
    {
        [Header("Identity")]
        public string enemyId = "normal";
        public string displayName = "Goblin";
        public EnemyType enemyType = EnemyType.Normal;

        [Header("Stats")]
        public float maxHealth = 78f;
        public float moveSpeed = 1.6f;
        public int goldReward = 6;
        public int livesDamage = 1;

        [Header("Armor & Resistances")]
        [Range(0f, 1f)] public float physicalDamageReduction = 0f;
        [Range(0f, 1f)] public float magicDamageReduction = 0f;

        [Header("Support & Aura")]
        public float healAmount = 0f;
        public float healRadius = 0f;
        public float healInterval = 2.0f;
        public bool canCleanse = false;
        public float hasteBuff = 0f;
        public float hasteRadius = 0f;
        public float hasteInterval = 2.6f;

        [Header("Tactical Movesets")]
        public bool isStealth = false;
        public bool canDash = false;
        public bool canShield = false;
        public bool canBlink = false;
        public bool canHexTower = false;
        public bool canEarthquakeSlam = false;
        public bool splitOnDeath = false;
        public int splitCount = 2;
        public EnemyData splitChildData;

        [Header("Prefabs")]
        public GameObject enemyPrefab;
    }
}
