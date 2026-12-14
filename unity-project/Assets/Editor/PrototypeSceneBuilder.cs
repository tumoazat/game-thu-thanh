using System.Collections.Generic;
using System.IO;
using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEngine;
using UnityEngine.UI;
using TowerDefense.Core;
using TowerDefense.Data;
using TowerDefense.Gameplay;
using TowerDefense.UI;

namespace TowerDefense.Editor
{
    public static class PrototypeSceneBuilder
    {
        [MenuItem("TowerDefense/Setup Prototype Scene")]
        public static void SetupScene()
        {
            // 0. Camera 2D Orthographic
            if (Camera.main != null)
            {
                Camera.main.orthographic = true;
                Camera.main.orthographicSize = 5.5f;
                Camera.main.clearFlags = CameraClearFlags.SolidColor;
                Camera.main.backgroundColor = new Color(0.23f, 0.49f, 0.27f); // Grass green
                Camera.main.transform.position = new Vector3(0f, 0f, -10f);
            }

            // 1. Create Prefabs & ScriptableObjects
            Directory.CreateDirectory("Assets/Prefabs");
            Directory.CreateDirectory("Assets/Data");

            GameObject projPrefab = CreatePrimitivePrefab("Assets/Prefabs/ArrowProjectile.prefab", PrimitiveType.Sphere, new Vector3(0.25f, 0.25f, 0.25f), Color.yellow);
            projPrefab.AddComponent<Projectile>();

            GameObject towerPrefab = CreatePrimitivePrefab("Assets/Prefabs/ArcherTower.prefab", PrimitiveType.Cube, new Vector3(0.8f, 0.8f, 0.8f), new Color(0.2f, 0.6f, 1f));
            towerPrefab.AddComponent<TowerController>();

            GameObject enemyPrefab = CreatePrimitivePrefab("Assets/Prefabs/NormalEnemy.prefab", PrimitiveType.Sphere, new Vector3(0.6f, 0.6f, 0.6f), new Color(0.9f, 0.25f, 0.25f));
            enemyPrefab.AddComponent<EnemyController>();

            TowerData archerData = ScriptableObject.CreateInstance<TowerData>();
            archerData.towerId = "archer";
            archerData.displayName = "Cung thủ";
            archerData.buildCost = 50;
            archerData.damage = 10f;
            archerData.fireRate = 1.0f;
            archerData.range = 4.0f;
            archerData.towerPrefab = towerPrefab;
            archerData.projectilePrefab = projPrefab;
            AssetDatabase.CreateAsset(archerData, "Assets/Data/ArcherTowerData.asset");

            EnemyData normalData = ScriptableObject.CreateInstance<EnemyData>();
            normalData.enemyId = "normal";
            normalData.displayName = "Thường";
            normalData.maxHealth = 30f;
            normalData.moveSpeed = 1.5f;
            normalData.goldReward = 5;
            normalData.livesDamage = 1;
            normalData.enemyPrefab = enemyPrefab;
            AssetDatabase.CreateAsset(normalData, "Assets/Data/NormalEnemyData.asset");
            AssetDatabase.SaveAssets();

            // 2. Managers
            GameObject managers = new GameObject("Managers");
            managers.AddComponent<EconomyManager>();
            managers.AddComponent<LevelManager>();
            managers.AddComponent<SaveManager>();
            managers.AddComponent<AudioManager>();
            managers.AddComponent<MonetizationManager>();
            WaveSpawner spawner = managers.AddComponent<WaveSpawner>();

            // 3. Waypoints + Visible Road
            GameObject wpRoot = new GameObject("Waypoints");
            Vector3[] wpPositions =
            {
                new Vector3(-7f, 2f, 0f),
                new Vector3(-2f, 2f, 0f),
                new Vector3(-2f, -2f, 0f),
                new Vector3(3f, -2f, 0f),
                new Vector3(7f, 0f, 0f)
            };
            Transform[] waypoints = new Transform[wpPositions.Length];
            for (int i = 0; i < wpPositions.Length; i++)
            {
                GameObject wp = new GameObject($"WP_{i}");
                wp.transform.SetParent(wpRoot.transform);
                wp.transform.position = wpPositions[i];
                waypoints[i] = wp.transform;
            }

            LineRenderer road = wpRoot.AddComponent<LineRenderer>();
            road.positionCount = wpPositions.Length;
            road.SetPositions(wpPositions);
            road.startWidth = 0.7f;
            road.endWidth = 0.7f;
            road.material = new Material(Shader.Find("Sprites/Default"));
            road.startColor = new Color(0.76f, 0.65f, 0.45f);
            road.endColor = new Color(0.76f, 0.65f, 0.45f);

            SerializedObject spawnerSO = new SerializedObject(spawner);
            SerializedProperty wpProp = spawnerSO.FindProperty("waypoints");
            wpProp.arraySize = waypoints.Length;
            for (int i = 0; i < waypoints.Length; i++)
            {
                wpProp.GetArrayElementAtIndex(i).objectReferenceValue = waypoints[i];
            }

            SerializedProperty wavesProp = spawnerSO.FindProperty("waves");
            wavesProp.arraySize = 2;
            for (int w = 0; w < 2; w++)
            {
                SerializedProperty groupsProp = wavesProp.GetArrayElementAtIndex(w).FindPropertyRelative("groups");
                groupsProp.arraySize = 1;
                SerializedProperty group = groupsProp.GetArrayElementAtIndex(0);
                group.FindPropertyRelative("enemyData").objectReferenceValue = normalData;
                group.FindPropertyRelative("count").intValue = 5 + w * 3;
                group.FindPropertyRelative("interval").floatValue = 1.0f;
            }
            spawnerSO.ApplyModifiedProperties();

            // 4. Build Slots
            GameObject slotsRoot = new GameObject("BuildSlots");
            Vector3[] slotPositions =
            {
                new Vector3(-4.5f, 0f, 0f),
                new Vector3(-4.5f, 3.5f, 0f),
                new Vector3(0.5f, 0f, 0f),
                new Vector3(0.5f, -3.5f, 0f),
                new Vector3(4.5f, 1.5f, 0f),
                new Vector3(4.5f, -1.5f, 0f)
            };
            for (int i = 0; i < slotPositions.Length; i++)
            {
                GameObject slot = GameObject.CreatePrimitive(PrimitiveType.Quad);
                slot.name = $"BuildSlot_{i}";
                slot.transform.SetParent(slotsRoot.transform);
                slot.transform.position = slotPositions[i];
                slot.transform.localScale = new Vector3(1.0f, 1.0f, 1f);
                slot.GetComponent<Renderer>().sharedMaterial = new Material(Shader.Find("Sprites/Default")) { color = new Color(0.55f, 0.55f, 0.55f) };
                BuildSlot bs = slot.AddComponent<BuildSlot>();
                SerializedObject bsSO = new SerializedObject(bs);
                bsSO.FindProperty("defaultTower").objectReferenceValue = archerData;
                bsSO.ApplyModifiedProperties();
            }

            // 5. UI Canvas
            GameObject canvasObj = new GameObject("Canvas");
            Canvas canvas = canvasObj.AddComponent<Canvas>();
            canvas.renderMode = RenderMode.ScreenSpaceOverlay;
            canvasObj.AddComponent<CanvasScaler>();
            canvasObj.AddComponent<GraphicRaycaster>();
            UIManager uiManager = canvasObj.AddComponent<UIManager>();

            Text goldText = CreateHudText(canvasObj.transform, "GoldText", new Vector2(-220, -30), "Gold: 100");
            Text livesText = CreateHudText(canvasObj.transform, "LivesText", new Vector2(0, -30), "Lives: 20");
            Text waveText = CreateHudText(canvasObj.transform, "WaveText", new Vector2(220, -30), "Wave: 0/2");

            SerializedObject uiSO = new SerializedObject(uiManager);
            uiSO.FindProperty("goldText").objectReferenceValue = goldText;
            uiSO.FindProperty("livesText").objectReferenceValue = livesText;
            uiSO.FindProperty("waveText").objectReferenceValue = waveText;
            uiSO.ApplyModifiedProperties();

            EditorSceneManager.MarkSceneDirty(EditorSceneManager.GetActiveScene());
            Debug.Log("[PrototypeSceneBuilder] Playable prototype scene setup complete!");
        }

        private static GameObject CreatePrimitivePrefab(string path, PrimitiveType type, Vector3 scale, Color color)
        {
            GameObject temp = GameObject.CreatePrimitive(type);
            temp.transform.localScale = scale;
            Material mat = new Material(Shader.Find("Sprites/Default")) { color = color };
            temp.GetComponent<Renderer>().sharedMaterial = mat;
            GameObject prefab = PrefabUtility.SaveAsPrefabAsset(temp, path);
            Object.DestroyImmediate(temp);
            return prefab;
        }

        private static Text CreateHudText(Transform parent, string name, Vector2 anchoredPos, string defaultText)
        {
            GameObject obj = new GameObject(name);
            obj.transform.SetParent(parent, false);
            RectTransform rt = obj.AddComponent<RectTransform>();
            rt.anchorMin = new Vector2(0.5f, 1f);
            rt.anchorMax = new Vector2(0.5f, 1f);
            rt.anchoredPosition = anchoredPos;
            rt.sizeDelta = new Vector2(180, 40);

            Text txt = obj.AddComponent<Text>();
            txt.text = defaultText;
            txt.fontSize = 22;
            txt.alignment = TextAnchor.MiddleCenter;
            txt.color = Color.white;
            return txt;
        }
    }
}
