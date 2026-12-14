using System;
using UnityEngine;

namespace TowerDefense.Core
{
    public class QuestManager : MonoBehaviour
    {
        public static QuestManager Instance { get; private set; }

        public int EnemiesKilled { get; private set; }
        public int ShatterCombos { get; private set; }
        public bool FlawlessWinAchieved { get; private set; }

        public event Action<string, int> OnQuestCompleted; // questName, gemReward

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

        public void RecordEnemyKill()
        {
            EnemiesKilled++;
            if (EnemiesKilled == 50)
            {
                AwardQuest("Hạ 50 Quái vật", 10);
            }
        }

        public void RecordShatterCombo()
        {
            ShatterCombos++;
            if (ShatterCombos == 20)
            {
                AwardQuest("20 lần Combo Vỡ Băng", 15);
            }
        }

        public void RecordWin(int remainingLives, int maxLives)
        {
            if (!FlawlessWinAchieved && remainingLives >= maxLives)
            {
                FlawlessWinAchieved = true;
                AwardQuest("Thắng hoàn hảo (100% Mạng)", 20);
            }
        }

        private void AwardQuest(string questName, int gems)
        {
            if (MonetizationManager.Instance != null)
            {
                MonetizationManager.Instance.AddGems(gems);
            }
            OnQuestCompleted?.Invoke(questName, gems);
        }
    }
}
