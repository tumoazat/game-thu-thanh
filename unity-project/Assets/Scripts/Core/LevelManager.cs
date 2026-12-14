using UnityEngine;
using UnityEngine.SceneManagement;

namespace TowerDefense.Core
{
    public class LevelManager : MonoBehaviour
    {
        public static LevelManager Instance { get; private set; }

        [SerializeField] private int currentLevelId = 1;
        [SerializeField] private int maxLives = 20;

        public int CurrentLevelId => currentLevelId;

        private void Awake()
        {
            if (Instance != null && Instance != this)
            {
                Destroy(gameObject);
                return;
            }
            Instance = this;
        }

        private void OnEnable()
        {
            if (EconomyManager.Instance != null)
            {
                EconomyManager.Instance.OnGameEnded += HandleGameEnded;
            }
        }

        private void OnDisable()
        {
            if (EconomyManager.Instance != null)
            {
                EconomyManager.Instance.OnGameEnded -= HandleGameEnded;
            }
        }

        public int CalculateStars(int remainingLives)
        {
            if (remainingLives <= 0) return 0;
            float ratio = (float)remainingLives / Mathf.Max(1, maxLives);
            if (ratio >= 0.8f) return 3;
            if (ratio >= 0.5f) return 2;
            return 1;
        }

        private void HandleGameEnded(bool won)
        {
            if (!won) return;

            int lives = EconomyManager.Instance != null ? EconomyManager.Instance.Lives : 0;
            int stars = CalculateStars(lives);

            if (SaveManager.Instance != null)
            {
                SaveManager.Instance.RecordLevelWin(currentLevelId, stars);
            }
        }

        public void LoadLevel(int levelId)
        {
            currentLevelId = levelId;
            Time.timeScale = 1f;
            SceneManager.LoadScene($"Level_{levelId}");
        }

        public void RestartLevel()
        {
            Time.timeScale = 1f;
            SceneManager.LoadScene(SceneManager.GetActiveScene().buildIndex);
        }

        public void LoadMainMenu()
        {
            Time.timeScale = 1f;
            SceneManager.LoadScene("MainMenu");
        }
    }
}
