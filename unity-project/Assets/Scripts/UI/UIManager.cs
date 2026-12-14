using UnityEngine;
using UnityEngine.UI;
using TowerDefense.Core;

namespace TowerDefense.UI
{
    public class UIManager : MonoBehaviour
    {
        [Header("HUD")]
        [SerializeField] private Text goldText;
        [SerializeField] private Text livesText;
        [SerializeField] private Text waveText;
        [SerializeField] private Text speedButtonText;

        [Header("Panels")]
        [SerializeField] private GameObject pausePanel;
        [SerializeField] private GameObject resultPanel;
        [SerializeField] private Text resultTitleText;
        [SerializeField] private Text resultStarsText;

        private bool isFastForward = false;
        private bool isPaused = false;

        private WaveSpawner waveSpawner;

        private void Start()
        {
            if (EconomyManager.Instance != null)
            {
                EconomyManager.Instance.OnGoldChanged += UpdateGold;
                EconomyManager.Instance.OnLivesChanged += UpdateLives;
                EconomyManager.Instance.OnGameEnded += ShowResult;

                UpdateGold(EconomyManager.Instance.Gold);
                UpdateLives(EconomyManager.Instance.Lives);
            }

            waveSpawner = FindFirstObjectByType<WaveSpawner>();
            if (waveSpawner != null)
            {
                waveSpawner.OnWaveChanged += UpdateWave;
                UpdateWave(waveSpawner.CurrentWave, waveSpawner.TotalWaves);
            }

            if (pausePanel != null) pausePanel.SetActive(false);
            if (resultPanel != null) resultPanel.SetActive(false);
        }

        private void OnDestroy()
        {
            if (EconomyManager.Instance != null)
            {
                EconomyManager.Instance.OnGoldChanged -= UpdateGold;
                EconomyManager.Instance.OnLivesChanged -= UpdateLives;
                EconomyManager.Instance.OnGameEnded -= ShowResult;
            }
            if (waveSpawner != null)
            {
                waveSpawner.OnWaveChanged -= UpdateWave;
            }
        }

        public void UpdateGold(int gold)
        {
            if (goldText != null) goldText.text = $"Gold: {gold}";
        }

        public void UpdateLives(int lives)
        {
            if (livesText != null) livesText.text = $"Lives: {lives}";
        }

        public void UpdateWave(int current, int total)
        {
            if (waveText != null) waveText.text = $"Wave: {current}/{total}";
        }

        public void ToggleSpeed()
        {
            if (isPaused) return;
            isFastForward = !isFastForward;
            Time.timeScale = isFastForward ? 2f : 1f;
            if (speedButtonText != null) speedButtonText.text = isFastForward ? "2x" : "1x";
        }

        public void TogglePause()
        {
            isPaused = !isPaused;
            if (pausePanel != null) pausePanel.SetActive(isPaused);
            Time.timeScale = isPaused ? 0f : (isFastForward ? 2f : 1f);
        }

        private void ShowResult(bool won)
        {
            Time.timeScale = 0f;
            if (resultPanel != null) resultPanel.SetActive(true);
            if (resultTitleText != null) resultTitleText.text = won ? "CHIẾN THẮNG!" : "THẤT BẠI";

            if (resultStarsText != null && LevelManager.Instance != null && EconomyManager.Instance != null)
            {
                int stars = won ? LevelManager.Instance.CalculateStars(EconomyManager.Instance.Lives) : 0;
                resultStarsText.text = $"{stars} ★";
            }
        }
    }
}
