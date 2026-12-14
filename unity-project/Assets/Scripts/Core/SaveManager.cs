using System;
using System.Collections.Generic;
using System.IO;
using UnityEngine;

namespace TowerDefense.Core
{
    [Serializable]
    public class GameSettingsData
    {
        public bool soundEnabled = true;
        public bool musicEnabled = true;
        public bool vibrationEnabled = true;
        public string language = "vi"; // "vi" or "en"
    }

    [Serializable]
    public class PlayerSaveData
    {
        public int unlockedLevel = 1;
        public int gems = 0;
        public bool adsRemoved = false;
        public List<int> levelStars = new List<int>(); // index 0 = level 1
        public List<string> unlockedTowers = new List<string> { "archer", "cannon", "ice", "poison" };
        public GameSettingsData settings = new GameSettingsData();
    }

    public class SaveManager : MonoBehaviour
    {
        public static SaveManager Instance { get; private set; }
        public PlayerSaveData Data { get; private set; }

        private const string WebGLSaveKey = "TowerDefense_SaveData";
        private string SavePath => Path.Combine(Application.persistentDataPath, "save.json");

        private void Awake()
        {
            if (Instance != null && Instance != this)
            {
                Destroy(gameObject);
                return;
            }
            Instance = this;
            DontDestroyOnLoad(gameObject);
            Load();
        }

        public void Load()
        {
#if UNITY_WEBGL && !UNITY_EDITOR
            if (PlayerPrefs.HasKey(WebGLSaveKey))
            {
                string json = PlayerPrefs.GetString(WebGLSaveKey);
                Data = JsonUtility.FromJson<PlayerSaveData>(json) ?? new PlayerSaveData();
            }
            else
            {
                Data = new PlayerSaveData();
            }
#else
            if (File.Exists(SavePath))
            {
                string json = File.ReadAllText(SavePath);
                Data = JsonUtility.FromJson<PlayerSaveData>(json) ?? new PlayerSaveData();
            }
            else
            {
                Data = new PlayerSaveData();
            }
#endif
        }

        public void Save()
        {
            string json = JsonUtility.ToJson(Data, true);
#if UNITY_WEBGL && !UNITY_EDITOR
            PlayerPrefs.SetString(WebGLSaveKey, json);
            PlayerPrefs.Save();
#else
            File.WriteAllText(SavePath, json);
#endif
        }

        public int GetStars(int levelId)
        {
            int index = levelId - 1;
            if (index < 0 || index >= Data.levelStars.Count) return 0;
            return Data.levelStars[index];
        }

        public bool IsTowerUnlocked(string towerId)
        {
            return Data.unlockedTowers != null && Data.unlockedTowers.Contains(towerId);
        }

        public bool TryUnlockTower(string towerId, int gemCost)
        {
            if (IsTowerUnlocked(towerId)) return true;
            if (Data.gems < gemCost) return false;

            Data.gems -= gemCost;
            Data.unlockedTowers.Add(towerId);
            Save();
            return true;
        }

        public void RecordLevelWin(int levelId, int stars)
        {
            int index = levelId - 1;
            while (Data.levelStars.Count <= index)
            {
                Data.levelStars.Add(0);
            }

            if (stars > Data.levelStars[index])
            {
                Data.levelStars[index] = stars;
            }

            if (stars >= 1 && levelId >= Data.unlockedLevel)
            {
                Data.unlockedLevel = levelId + 1;
            }

            Save();
        }
    }
}
