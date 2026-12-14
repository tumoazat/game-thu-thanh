using UnityEngine;
using TowerDefense.Core;
using TowerDefense.Data;

namespace TowerDefense.Gameplay
{
    public class BuildSlot : MonoBehaviour
    {
        [SerializeField] private TowerData defaultTower;
        private TowerController builtTower;

        public bool IsOccupied => builtTower != null;
        public TowerController BuiltTower => builtTower;

        private void OnMouseDown()
        {
            if (!IsOccupied)
            {
                TryBuild(defaultTower);
            }
        }

        public bool TryBuild(TowerData towerData)
        {
            if (IsOccupied || towerData == null || towerData.towerPrefab == null)
                return false;

            if (EconomyManager.Instance == null || !EconomyManager.Instance.SpendGold(towerData.buildCost))
                return false;

            GameObject obj = Instantiate(towerData.towerPrefab, transform.position, Quaternion.identity, transform);
            builtTower = obj.GetComponent<TowerController>();
            if (builtTower != null)
            {
                builtTower.Initialize(towerData);
            }
            return true;
        }

        public bool TryUpgradeTower()
        {
            return IsOccupied && builtTower.TryUpgrade();
        }

        public void SellTower()
        {
            if (!IsOccupied) return;
            builtTower.Sell();
            builtTower = null;
        }
    }
}
