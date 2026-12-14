using UnityEngine;
using TowerDefense.Core;

namespace TowerDefense.Gameplay
{
    public class GoldMineTower : MonoBehaviour
    {
        [SerializeField] private int goldPerTick = 10;
        [SerializeField] private float tickInterval = 8f;

        private float timer = 0f;

        private void Update()
        {
            if (EconomyManager.Instance == null || EconomyManager.Instance.IsGameOver) return;

            timer += Time.deltaTime;
            if (timer >= tickInterval)
            {
                timer = 0f;
                EconomyManager.Instance.AddGold(goldPerTick);
            }
        }
    }
}
