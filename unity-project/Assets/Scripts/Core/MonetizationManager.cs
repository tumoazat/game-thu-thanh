using System;
using UnityEngine;
using TowerDefense.Gameplay;

namespace TowerDefense.Core
{
    public class MonetizationManager : MonoBehaviour
    {
        public static MonetizationManager Instance { get; private set; }

        [Header("Support Costs (Gems)")]
        [SerializeField] private int goldBoostCost = 10;
        [SerializeField] private int healBaseCost = 15;
        [SerializeField] private int globalSlowCost = 15;

        private void Awake()
        {
            if (Instance != null && Instance != this)
            {
                Destroy(gameObject);
                return;
            }
            Instance = this;
            DontDestroyOnLoad(gameObject);
        }

        public int Gems => SaveManager.Instance != null ? SaveManager.Instance.Data.gems : 0;
        public bool AdsRemoved => SaveManager.Instance != null && SaveManager.Instance.Data.adsRemoved;

        public void AddGems(int amount)
        {
            if (amount <= 0 || SaveManager.Instance == null) return;
            SaveManager.Instance.Data.gems += amount;
            SaveManager.Instance.Save();
        }

        public bool SpendGems(int amount)
        {
            if (amount <= 0 || SaveManager.Instance == null) return false;
            if (SaveManager.Instance.Data.gems < amount) return false;

            SaveManager.Instance.Data.gems -= amount;
            SaveManager.Instance.Save();
            return true;
        }

        public void PurchaseRemoveAds()
        {
            if (SaveManager.Instance == null) return;
            SaveManager.Instance.Data.adsRemoved = true;
            SaveManager.Instance.Save();
        }

        /// <summary>
        /// Hook for rewarded ad SDK (only triggered voluntarily by the player).
        /// </summary>
        public void ShowRewardedAd(Action onRewarded)
        {
            // TODO: Integrate AdMob / Unity Ads SDK here.
            onRewarded?.Invoke();
        }

        public bool UseGoldBoost(bool viaAd = false)
        {
            if (EconomyManager.Instance == null) return false;
            if (!viaAd && !SpendGems(goldBoostCost)) return false;

            EconomyManager.Instance.AddGold(50);
            return true;
        }

        public bool UseHealBase(bool viaAd = false)
        {
            if (EconomyManager.Instance == null) return false;
            if (!viaAd && !SpendGems(healBaseCost)) return false;

            EconomyManager.Instance.AddLives(3);
            return true;
        }

        public bool UseGlobalSlow(bool viaAd = false)
        {
            if (!viaAd && !SpendGems(globalSlowCost)) return false;

            EnemyController[] enemies = FindObjectsByType<EnemyController>(FindObjectsSortMode.None);
            foreach (EnemyController enemy in enemies)
            {
                if (enemy.IsAlive)
                {
                    enemy.ApplySlow(0.5f, 5f);
                }
            }
            return true;
        }
    }
}
