using UnityEngine;
using TowerDefense.Core;

namespace TowerDefense.Gameplay
{
    public class ShovelTool : MonoBehaviour
    {
        [SerializeField] private int digCost = 60;
        [SerializeField] private GameObject buildSlotPrefab;
        [SerializeField] private float minDistanceFromSlots = 1.5f;

        public bool CanDigAt(Vector3 worldPos)
        {
            foreach (BuildSlot slot in FindObjectsByType<BuildSlot>())
            {
                if (Vector3.Distance(worldPos, slot.transform.position) < minDistanceFromSlots)
                    return false;
            }
            return true;
        }

        public bool TryDigBuildSlot(Vector3 worldPos)
        {
            if (buildSlotPrefab == null || !CanDigAt(worldPos)) return false;
            if (EconomyManager.Instance == null || !EconomyManager.Instance.SpendGold(digCost)) return false;

            Instantiate(buildSlotPrefab, worldPos, Quaternion.identity);
            return true;
        }
    }
}
