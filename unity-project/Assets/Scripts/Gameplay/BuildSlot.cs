using UnityEngine;
using TowerDefense.Core;
using TowerDefense.Data;

namespace TowerDefense.Gameplay
{
    public enum TileBuffType
    {
        None,
        Wind,         // +20% fire rate
        AncientStone  // +25% range
    }

    public class BuildSlot : MonoBehaviour
    {
        [SerializeField] private TowerData defaultTower;
        [SerializeField] private TileBuffType tileBuff = TileBuffType.None;
        private TowerController builtTower;

        public TileBuffType TileBuff => tileBuff;
        public bool IsOccupied => builtTower != null;
        public TowerController BuiltTower => builtTower;

        private void OnMouseDown()
        {
            if (!IsOccupied)
            {
                TowerData toBuild = (TowerSelector.Instance != null && TowerSelector.Instance.SelectedTower != null)
                    ? TowerSelector.Instance.SelectedTower
                    : defaultTower;
                TryBuild(toBuild);
            }
            else
            {
                // Click occupied slot to upgrade if affordable
                TryUpgradeTower();
            }
        }

        public bool TryBuild(TowerData towerData)
        {
            if (IsOccupied || towerData == null || towerData.towerPrefab == null)
                return false;

            if (EconomyManager.Instance == null || !EconomyManager.Instance.SpendGold(towerData.buildCost))
                return false;

            GameObject obj = Instantiate(towerData.towerPrefab, transform.position + Vector3.up * 0.25f, Quaternion.identity, transform);
            builtTower = obj.GetComponent<TowerController>();
            if (builtTower != null)
            {
                builtTower.Initialize(towerData, tileBuff);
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
