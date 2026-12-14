using System;
using UnityEngine;

namespace TowerDefense.Core
{
    public class EconomyManager : MonoBehaviour
    {
        public static EconomyManager Instance { get; private set; }

        [Header("Starting Resources")]
        [SerializeField] private int startingGold = 100;
        [SerializeField] private int startingLives = 20;

        public int Gold { get; private set; }
        public int Lives { get; private set; }
        public bool IsGameOver { get; private set; }

        public event Action<int> OnGoldChanged;
        public event Action<int> OnLivesChanged;
        public event Action<bool> OnGameEnded; // true = win, false = lose

        private void Awake()
        {
            if (Instance != null && Instance != this)
            {
                Destroy(gameObject);
                return;
            }
            Instance = this;

            Gold = startingGold;
            Lives = startingLives;
        }

        public bool CanAfford(int amount) => !IsGameOver && Gold >= amount;

        public bool SpendGold(int amount)
        {
            if (amount < 0 || !CanAfford(amount)) return false;

            Gold -= amount;
            OnGoldChanged?.Invoke(Gold);
            return true;
        }

        public void AddGold(int amount)
        {
            if (amount <= 0 || IsGameOver) return;

            Gold += amount;
            OnGoldChanged?.Invoke(Gold);
        }

        public void AddLives(int amount)
        {
            if (amount <= 0 || IsGameOver) return;

            Lives += amount;
            OnLivesChanged?.Invoke(Lives);
        }

        public void LoseLives(int amount)
        {
            if (amount <= 0 || IsGameOver) return;

            Lives = Mathf.Max(0, Lives - amount);
            OnLivesChanged?.Invoke(Lives);

            if (Lives <= 0)
            {
                EndGame(false);
            }
        }

        public void TriggerWin()
        {
            if (IsGameOver || Lives <= 0) return;
            EndGame(true);
        }

        private void EndGame(bool won)
        {
            IsGameOver = true;
            OnGameEnded?.Invoke(won);
        }
    }
}
