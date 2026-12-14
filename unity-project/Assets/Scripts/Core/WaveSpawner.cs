using System;
using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using TowerDefense.Data;
using TowerDefense.Gameplay;

namespace TowerDefense.Core
{
    [Serializable]
    public class WaveGroup
    {
        public EnemyData enemyData;
        public int count = 5;
        public float interval = 1.0f;
    }

    [Serializable]
    public class WaveConfig
    {
        public List<WaveGroup> groups = new List<WaveGroup>();
    }

    public class WaveSpawner : MonoBehaviour
    {
        [Header("Path & Waves")]
        [SerializeField] private Transform[] waypoints;
        [SerializeField] private List<WaveConfig> waves = new List<WaveConfig>();
        [SerializeField] private float timeBetweenWaves = 5f;
        [SerializeField] private int earlyCallBonusGold = 15;
        [SerializeField] private bool enableEndlessMode = false;

        private int currentWaveIndex = 0;
        private int activeEnemies = 0;
        private bool isWaitingForNextWave = false;
        private bool earlyCallTriggered = false;

        public int CurrentWave => currentWaveIndex;
        public int TotalWaves => waves.Count;
        public bool CanCallEarly => isWaitingForNextWave && currentWaveIndex < waves.Count;

        public event Action<int, int> OnWaveChanged;

        private void Start()
        {
            StartCoroutine(RunWaves());
        }

        public void CallNextWaveEarly()
        {
            if (!CanCallEarly) return;

            earlyCallTriggered = true;
            if (EconomyManager.Instance != null)
            {
                EconomyManager.Instance.AddGold(earlyCallBonusGold);
            }
        }

        private IEnumerator RunWaves()
        {
            while (currentWaveIndex < waves.Count)
            {
                if (EconomyManager.Instance != null && EconomyManager.Instance.IsGameOver)
                    yield break;

                isWaitingForNextWave = true;
                earlyCallTriggered = false;
                float timer = timeBetweenWaves;
                while (timer > 0f && !earlyCallTriggered)
                {
                    timer -= Time.deltaTime;
                    yield return null;
                }
                isWaitingForNextWave = false;

                OnWaveChanged?.Invoke(currentWaveIndex + 1, waves.Count);

                WaveConfig wave = waves[currentWaveIndex];
                foreach (WaveGroup group in wave.groups)
                {
                    for (int i = 0; i < group.count; i++)
                    {
                        if (EconomyManager.Instance != null && EconomyManager.Instance.IsGameOver)
                            yield break;

                        SpawnEnemy(group.enemyData, currentWaveIndex + 1);
                        yield return new WaitForSeconds(group.interval);
                    }
                }

                currentWaveIndex++;
                yield return new WaitUntil(() => activeEnemies <= 0);
            }

            if (EconomyManager.Instance != null && !EconomyManager.Instance.IsGameOver)
            {
                EconomyManager.Instance.TriggerWin();
            }
        }

        private void SpawnEnemy(EnemyData data, int waveNumber)
        {
            if (data == null || data.enemyPrefab == null || waypoints.Length == 0) return;

            GameObject obj = Instantiate(data.enemyPrefab, waypoints[0].position, Quaternion.identity);
            EnemyController enemy = obj.GetComponent<EnemyController>();
            if (enemy != null)
            {
                activeEnemies++;
                enemy.Initialize(data, waypoints, waveNumber, HandleEnemyRemoved);
            }
        }

        private void HandleEnemyRemoved()
        {
            activeEnemies = Mathf.Max(0, activeEnemies - 1);
        }
    }
}
