using System;
using UnityEngine;
using TowerDefense.Data;

namespace TowerDefense.Core
{
    public class TowerSelector : MonoBehaviour
    {
        public static TowerSelector Instance { get; private set; }

        [SerializeField] private TowerData[] availableTowers;
        public int SelectedIndex { get; private set; } = 0;

        public TowerData SelectedTower =>
            (availableTowers != null && SelectedIndex >= 0 && SelectedIndex < availableTowers.Length)
                ? availableTowers[SelectedIndex]
                : null;

        public event Action<TowerData, int> OnSelectionChanged;

        private void Awake()
        {
            if (Instance != null && Instance != this)
            {
                Destroy(gameObject);
                return;
            }
            Instance = this;
        }

        public void SelectTower(int index)
        {
            if (availableTowers == null || index < 0 || index >= availableTowers.Length) return;
            SelectedIndex = index;
            OnSelectionChanged?.Invoke(availableTowers[index], index);
        }
    }
}
