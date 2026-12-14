using System.Collections.Generic;
using System.IO;
using System.Linq;
using UnityEditor;
using UnityEditor.Animations;
using UnityEditor.SceneManagement;
using UnityEngine;
using UnityEngine.EventSystems;
using UnityEngine.UI;
using TowerDefense.Core;
using TowerDefense.Data;
using TowerDefense.Gameplay;
using TowerDefense.UI;

namespace TowerDefense.Editor
{
    public static class FullAssetAndAnimationBuilder
    {
        [MenuItem("TowerDefense/Build Full Assets, Animations & Level 1")]
        public static void BuildAll()
        {
            Directory.CreateDirectory("Assets/Prefabs/Towers");
            Directory.CreateDirectory("Assets/Prefabs/Enemies");
            Directory.CreateDirectory("Assets/Prefabs/VFX");
            Directory.CreateDirectory("Assets/Data/Towers");
            Directory.CreateDirectory("Assets/Data/Enemies");
            Directory.CreateDirectory("Assets/Animations/Defenders");
            Directory.CreateDirectory("Assets/Animations/Enemies");
            Directory.CreateDirectory("Assets/Animations/VFX");
            Directory.CreateDirectory("Assets/Scenes");

            AssetDatabase.Refresh();

            // 1. Configure all extracted PNGs as crisp Single Sprites
            ConfigureAllPngSprites("Assets/Sprites/Towers", 220f, new Vector2(0.5f, 0.15f));
            ConfigureAllPngSprites("Assets/Sprites/Enemies", 180f, new Vector2(0.5f, 0.15f));
            ConfigureAllPngSprites("Assets/Sprites/Environment", 256f, new Vector2(0.5f, 0.5f));
            ConfigureAllPngSprites("Assets/Sprites/Defenders", 260f, new Vector2(0.5f, 0.15f));
            ConfigureAllPngSprites("Assets/Sprites/EnemyAnims", 240f, new Vector2(0.5f, 0.15f));
            ConfigureAllPngSprites("Assets/Sprites/VFX", 256f, new Vector2(0.5f, 0.5f));

            // 2. Build 8 Animated Projectile & Impact VFX Prefabs
            GameObject archerProj = CreateAnimatedVfxPrefab("Assets/Prefabs/VFX/ArcherProjectile.prefab", "Assets/Sprites/VFX/archer_projectile", "Assets/Animations/VFX/ArcherProj", 12f, true, true, 0.85f, 8);
            GameObject archerImpact = CreateAnimatedVfxPrefab("Assets/Prefabs/VFX/ArcherImpact.prefab", "Assets/Sprites/VFX/archer_impact", "Assets/Animations/VFX/ArcherImpact", 12f, false, false, 1.0f, 10);

            GameObject cannonProj = CreateAnimatedVfxPrefab("Assets/Prefabs/VFX/CannonProjectile.prefab", "Assets/Sprites/VFX/cannon_projectile", "Assets/Animations/VFX/CannonProj", 10f, true, true, 0.85f, 8);
            GameObject cannonExplosion = CreateAnimatedVfxPrefab("Assets/Prefabs/VFX/CannonExplosion.prefab", "Assets/Sprites/VFX/cannon_explosion", "Assets/Animations/VFX/CannonExplosion", 10f, false, false, 1.6f, 10);

            GameObject iceProj = CreateAnimatedVfxPrefab("Assets/Prefabs/VFX/IceProjectile.prefab", "Assets/Sprites/VFX/ice_projectile", "Assets/Animations/VFX/IceProj", 12f, true, true, 0.85f, 8);
            GameObject iceImpact = CreateAnimatedVfxPrefab("Assets/Prefabs/VFX/IceImpact.prefab", "Assets/Sprites/VFX/ice_impact", "Assets/Animations/VFX/IceImpact", 12f, false, false, 1.2f, 10);

            GameObject poisonProj = CreateAnimatedVfxPrefab("Assets/Prefabs/VFX/PoisonProjectile.prefab", "Assets/Sprites/VFX/poison_projectile", "Assets/Animations/VFX/PoisonProj", 12f, true, true, 0.85f, 8);
            GameObject poisonSplash = CreateAnimatedVfxPrefab("Assets/Prefabs/VFX/PoisonSplash.prefab", "Assets/Sprites/VFX/poison_splash", "Assets/Animations/VFX/PoisonSplash", 10f, false, false, 1.3f, 10);

            // 3. Build 4 Tower Prefabs (Tower base sprite + Animated Defender on top) + 4 TowerData assets
            GameObject archerTowerPrefab = CreateTowerPrefab("Assets/Prefabs/Towers/ArcherTower.prefab", "Assets/Sprites/Towers/tower_archer.png", "Assets/Sprites/Defenders/archer", "Archer", new[] { 0, 1 }, new[] { 2, 3 }, 0.62f);
            GameObject cannonTowerPrefab = CreateTowerPrefab("Assets/Prefabs/Towers/CannonTower.prefab", "Assets/Sprites/Towers/tower_cannon.png", "Assets/Sprites/Defenders/cannonner", "Cannonner", new[] { 0, 1 }, new[] { 2, 3 }, 0.62f);
            GameObject iceTowerPrefab = CreateTowerPrefab("Assets/Prefabs/Towers/IceTower.prefab", "Assets/Sprites/Towers/tower_ice.png", "Assets/Sprites/Defenders/icemage", "IceMage", new[] { 1 }, new[] { 2, 3 }, 0.65f);
            GameObject poisonTowerPrefab = CreateTowerPrefab("Assets/Prefabs/Towers/PoisonTower.prefab", "Assets/Sprites/Towers/tower_poison.png", "Assets/Sprites/Defenders/alchemist", "Alchemist", new[] { 0, 1 }, new[] { 2, 3 }, 0.62f);

            TowerData archerData = CreateOrUpdateTowerData("Assets/Data/Towers/ArcherTowerData.asset", "archer", "Cung thủ", TowerType.Archer, DamageType.Physical, 50, 10f, 1.0f, 4.0f, 12f, 0f, 0f, 0f, 0f, 0f, archerTowerPrefab, archerProj, archerImpact);
            TowerData cannonData = CreateOrUpdateTowerData("Assets/Data/Towers/CannonTowerData.asset", "cannon", "Pháo", TowerType.Cannon, DamageType.Physical, 100, 25f, 0.5f, 3.5f, 10f, 1.2f, 0f, 0f, 0f, 0f, cannonTowerPrefab, cannonProj, cannonExplosion);
            TowerData iceData = CreateOrUpdateTowerData("Assets/Data/Towers/IceTowerData.asset", "ice", "Băng", TowerType.Ice, DamageType.Magical, 75, 5f, 0.8f, 3.2f, 11f, 0f, 0.4f, 1.5f, 0f, 0f, iceTowerPrefab, iceProj, iceImpact);
            TowerData poisonData = CreateOrUpdateTowerData("Assets/Data/Towers/PoisonTowerData.asset", "poison", "Độc", TowerType.Poison, DamageType.Magical, 90, 6f, 1.0f, 3.5f, 11f, 0f, 0f, 0f, 6f, 3.0f, poisonTowerPrefab, poisonProj, poisonSplash);

            // 4. Build 5 Animated Enemy Prefabs + 5 EnemyData assets
            GameObject goblinPrefab = CreateEnemyPrefab("Assets/Prefabs/Enemies/GoblinEnemy.prefab", "Assets/Sprites/EnemyAnims/goblin", "Goblin", new[] { 0, 1, 2 }, 3, 4, 0.95f);
            GameObject impPrefab = CreateEnemyPrefab("Assets/Prefabs/Enemies/FastImpEnemy.prefab", "Assets/Sprites/EnemyAnims/imp", "FastImp", new[] { 0, 1, 2 }, 3, 4, 0.92f);
            GameObject knightPrefab = CreateEnemyPrefab("Assets/Prefabs/Enemies/ArmoredKnightEnemy.prefab", "Assets/Sprites/EnemyAnims/knight", "ArmoredKnight", new[] { 0, 1 }, 2, 3, 1.15f);
            GameObject healerPrefab = CreateStaticHealerPrefab("Assets/Prefabs/Enemies/HealerMageEnemy.prefab", "Assets/Sprites/Enemies/enemy_healer.png", 1.0f);
            GameObject bossPrefab = CreateEnemyPrefab("Assets/Prefabs/Enemies/BossDragonEnemy.prefab", "Assets/Sprites/EnemyAnims/boss", "BossDragon", new[] { 0, 1 }, 2, 3, 1.65f);

            EnemyData goblinData = CreateOrUpdateEnemyData("Assets/Data/Enemies/NormalEnemyData.asset", "normal", "Thường", EnemyType.Normal, 30f, 1.2f, 5, 1, 0f, 0f, 0f, goblinPrefab);
            EnemyData impData = CreateOrUpdateEnemyData("Assets/Data/Enemies/FastEnemyData.asset", "fast", "Nhanh", EnemyType.Fast, 20f, 2.0f, 6, 1, 0f, 0f, 0f, impPrefab);
            EnemyData knightData = CreateOrUpdateEnemyData("Assets/Data/Enemies/ArmoredEnemyData.asset", "armored", "Thép", EnemyType.Armored, 120f, 0.85f, 12, 1, 0.3f, 0f, 0f, knightPrefab);
            EnemyData healerData = CreateOrUpdateEnemyData("Assets/Data/Enemies/HealerEnemyData.asset", "heal", "Chữa", EnemyType.Healer, 60f, 1.0f, 10, 1, 0f, 10f, 2.5f, healerPrefab);
            EnemyData bossData = CreateOrUpdateEnemyData("Assets/Data/Enemies/BossEnemyData.asset", "boss", "Boss", EnemyType.Boss, 800f, 0.65f, 100, 5, 0.15f, 0f, 0f, bossPrefab);

            AssetDatabase.SaveAssets();

            // 5. Build Playable Level_1 Scene using all real transparent sprites & animations!
            BuildLevel1Scene(
                new[] { archerData, cannonData, iceData, poisonData },
                goblinData, impData, knightData, healerData, bossData
            );

            AssetDatabase.SaveAssets();
            Debug.Log("[FullAssetAndAnimationBuilder] Built ALL 4 Towers, 5 Enemies, 8 VFX Animations, and Level_1.unity!");
        }

        private static void ConfigureAllPngSprites(string folder, float ppu, Vector2 pivot)
        {
            if (!Directory.Exists(folder)) return;
            foreach (string file in Directory.GetFiles(folder, "*.png", SearchOption.AllDirectories))
            {
                string assetPath = file.Replace("\\", "/");
                TextureImporter importer = AssetImporter.GetAtPath(assetPath) as TextureImporter;
                if (importer == null) continue;

                bool changed = false;
                if (importer.textureType != TextureImporterType.Sprite) { importer.textureType = TextureImporterType.Sprite; changed = true; }
                if (importer.spriteImportMode != SpriteImportMode.Single) { importer.spriteImportMode = SpriteImportMode.Single; changed = true; }
                if (Mathf.Abs(importer.spritePixelsPerUnit - ppu) > 0.1f) { importer.spritePixelsPerUnit = ppu; changed = true; }
                if (!importer.alphaIsTransparency) { importer.alphaIsTransparency = true; changed = true; }

                TextureImporterSettings settings = new TextureImporterSettings();
                importer.ReadTextureSettings(settings);
                if (settings.spriteAlignment != (int)SpriteAlignment.Custom || settings.spritePivot != pivot)
                {
                    settings.spriteAlignment = (int)SpriteAlignment.Custom;
                    settings.spritePivot = pivot;
                    importer.SetTextureSettings(settings);
                    changed = true;
                }

                if (changed) importer.SaveAndReimport();
            }
        }

        private static Sprite[] LoadOrderedSprites(string folder)
        {
            if (!Directory.Exists(folder)) return new Sprite[0];
            return Directory.GetFiles(folder, "*.png")
                .OrderBy(f => f)
                .Select(f => AssetDatabase.LoadAssetAtPath<Sprite>(f.Replace("\\", "/")))
                .Where(s => s != null)
                .ToArray();
        }

        private static AnimationClip CreateSpriteClip(string clipPath, Sprite[] frames, float fps, bool loop)
        {
            AnimationClip clip = new AnimationClip { frameRate = fps };
            EditorCurveBinding binding = EditorCurveBinding.PPtrCurve("", typeof(SpriteRenderer), "m_Sprite");
            ObjectReferenceKeyframe[] keys = new ObjectReferenceKeyframe[frames.Length];
            for (int i = 0; i < frames.Length; i++)
            {
                keys[i] = new ObjectReferenceKeyframe { time = i / fps, value = frames[i] };
            }
            AnimationUtility.SetObjectReferenceCurve(clip, binding, keys);

            AnimationClipSettings settings = AnimationUtility.GetAnimationClipSettings(clip);
            settings.loopTime = loop;
            AnimationUtility.SetAnimationClipSettings(clip, settings);

            if (File.Exists(clipPath)) AssetDatabase.DeleteAsset(clipPath);
            AssetDatabase.CreateAsset(clip, clipPath);
            return clip;
        }

        private static GameObject CreateAnimatedVfxPrefab(string prefabPath, string spriteFolder, string animPrefix, float fps, bool loop, bool addProjectileScript, float scale, int sortingOrder)
        {
            Sprite[] frames = LoadOrderedSprites(spriteFolder);
            if (frames.Length == 0)
            {
                Debug.LogWarning($"[FullAssetAndAnimationBuilder] Missing VFX frames in {spriteFolder}");
                return null;
            }

            AnimationClip clip = CreateSpriteClip($"{animPrefix}.anim", frames, fps, loop);
            string ctrlPath = $"{animPrefix}.controller";
            if (File.Exists(ctrlPath)) AssetDatabase.DeleteAsset(ctrlPath);
            AnimatorController ctrl = AnimatorController.CreateAnimatorControllerAtPath(ctrlPath);
            ctrl.AddMotion(clip);

            GameObject go = new GameObject(Path.GetFileNameWithoutExtension(prefabPath));
            go.transform.localScale = Vector3.one * scale;
            SpriteRenderer sr = go.AddComponent<SpriteRenderer>();
            sr.sprite = frames[0];
            sr.sortingOrder = sortingOrder;

            Animator anim = go.AddComponent<Animator>();
            anim.runtimeAnimatorController = ctrl;

            if (addProjectileScript) go.AddComponent<Projectile>();

            GameObject prefab = PrefabUtility.SaveAsPrefabAsset(go, prefabPath);
            Object.DestroyImmediate(go);
            return prefab;
        }

        private static GameObject CreateTowerPrefab(string prefabPath, string baseSpritePath, string defenderFolder, string defenderName, int[] idleIdx, int[] attackIdx, float defenderYOffset)
        {
            Sprite baseSprite = AssetDatabase.LoadAssetAtPath<Sprite>(baseSpritePath);
            Sprite[] defFrames = LoadOrderedSprites(defenderFolder);

            GameObject root = new GameObject(Path.GetFileNameWithoutExtension(prefabPath));
            SpriteRenderer baseSr = root.AddComponent<SpriteRenderer>();
            baseSr.sprite = baseSprite;
            baseSr.sortingOrder = 4;
            root.transform.localScale = Vector3.one * 0.72f;
            root.AddComponent<TowerController>();

            GameObject firePoint = new GameObject("FirePoint");
            firePoint.transform.SetParent(root.transform);
            firePoint.transform.localPosition = new Vector3(0f, defenderYOffset + 0.35f, 0f);

            SerializedObject tcSO = new SerializedObject(root.GetComponent<TowerController>());
            tcSO.FindProperty("firePoint").objectReferenceValue = firePoint.transform;
            tcSO.ApplyModifiedPropertiesWithoutUndo();

            if (defFrames.Length > 0)
            {
                Sprite[] idleSprites = idleIdx.Where(i => i < defFrames.Length).Select(i => defFrames[i]).ToArray();
                Sprite[] atkSprites = attackIdx.Where(i => i < defFrames.Length).Select(i => defFrames[i]).ToArray();

                AnimationClip idleClip = CreateSpriteClip($"Assets/Animations/Defenders/{defenderName}_Idle.anim", idleSprites, 4f, true);
                AnimationClip atkClip = CreateSpriteClip($"Assets/Animations/Defenders/{defenderName}_Attack.anim", atkSprites, 10f, false);

                string ctrlPath = $"Assets/Animations/Defenders/{defenderName}.controller";
                if (File.Exists(ctrlPath)) AssetDatabase.DeleteAsset(ctrlPath);
                AnimatorController ctrl = AnimatorController.CreateAnimatorControllerAtPath(ctrlPath);
                ctrl.AddParameter("Attack", AnimatorControllerParameterType.Trigger);

                AnimatorStateMachine sm = ctrl.layers[0].stateMachine;
                AnimatorState idleState = sm.AddState("Idle");
                idleState.motion = idleClip;
                sm.defaultState = idleState;

                AnimatorState atkState = sm.AddState("Attack");
                atkState.motion = atkClip;

                AnimatorStateTransition toAtk = idleState.AddTransition(atkState);
                toAtk.AddCondition(AnimatorConditionMode.If, 0, "Attack");
                toAtk.hasExitTime = false;
                toAtk.duration = 0f;

                AnimatorStateTransition backIdle = atkState.AddTransition(idleState);
                backIdle.hasExitTime = true;
                backIdle.exitTime = 0.95f;
                backIdle.duration = 0f;

                GameObject defenderObj = new GameObject("Defender");
                defenderObj.transform.SetParent(root.transform);
                defenderObj.transform.localPosition = new Vector3(0f, defenderYOffset, 0f);
                defenderObj.transform.localScale = Vector3.one * 0.92f;

                SpriteRenderer defSr = defenderObj.AddComponent<SpriteRenderer>();
                defSr.sprite = idleSprites[0];
                defSr.sortingOrder = 5;

                Animator anim = defenderObj.AddComponent<Animator>();
                anim.runtimeAnimatorController = ctrl;
            }

            GameObject prefab = PrefabUtility.SaveAsPrefabAsset(root, prefabPath);
            Object.DestroyImmediate(root);
            return prefab;
        }

        private static GameObject CreateEnemyPrefab(string prefabPath, string spriteFolder, string enemyName, int[] walkIdx, int hitIdx, int dieIdx, float scale)
        {
            Sprite[] frames = LoadOrderedSprites(spriteFolder);
            if (frames.Length == 0) return null;

            Sprite[] walkSprites = walkIdx.Where(i => i < frames.Length).Select(i => frames[i]).ToArray();
            Sprite[] hitSprites = hitIdx < frames.Length ? new[] { frames[hitIdx] } : new[] { frames[0] };
            Sprite[] dieSprites = dieIdx < frames.Length ? new[] { frames[dieIdx] } : new[] { frames[0] };

            AnimationClip walkClip = CreateSpriteClip($"Assets/Animations/Enemies/{enemyName}_Walk.anim", walkSprites, 6f, true);
            AnimationClip hitClip = CreateSpriteClip($"Assets/Animations/Enemies/{enemyName}_Hit.anim", hitSprites, 8f, false);
            AnimationClip dieClip = CreateSpriteClip($"Assets/Animations/Enemies/{enemyName}_Die.anim", dieSprites, 6f, false);

            string ctrlPath = $"Assets/Animations/Enemies/{enemyName}.controller";
            if (File.Exists(ctrlPath)) AssetDatabase.DeleteAsset(ctrlPath);
            AnimatorController ctrl = AnimatorController.CreateAnimatorControllerAtPath(ctrlPath);
            ctrl.AddParameter("Hit", AnimatorControllerParameterType.Trigger);
            ctrl.AddParameter("Die", AnimatorControllerParameterType.Trigger);

            AnimatorStateMachine sm = ctrl.layers[0].stateMachine;
            AnimatorState walkState = sm.AddState("Walk");
            walkState.motion = walkClip;
            sm.defaultState = walkState;

            AnimatorState hitState = sm.AddState("Hit");
            hitState.motion = hitClip;

            AnimatorState dieState = sm.AddState("Die");
            dieState.motion = dieClip;

            AnimatorStateTransition toHit = walkState.AddTransition(hitState);
            toHit.AddCondition(AnimatorConditionMode.If, 0, "Hit");
            toHit.hasExitTime = false;
            toHit.duration = 0f;

            AnimatorStateTransition hitBack = hitState.AddTransition(walkState);
            hitBack.hasExitTime = true;
            hitBack.exitTime = 0.9f;
            hitBack.duration = 0f;

            AnimatorStateTransition anyToDie = sm.AddAnyStateTransition(dieState);
            anyToDie.AddCondition(AnimatorConditionMode.If, 0, "Die");
            anyToDie.hasExitTime = false;
            anyToDie.duration = 0f;

            GameObject go = new GameObject(Path.GetFileNameWithoutExtension(prefabPath));
            go.transform.localScale = Vector3.one * scale;
            SpriteRenderer sr = go.AddComponent<SpriteRenderer>();
            sr.sprite = walkSprites[0];
            sr.sortingOrder = 6;

            Animator anim = go.AddComponent<Animator>();
            anim.runtimeAnimatorController = ctrl;
            go.AddComponent<EnemyController>();

            GameObject prefab = PrefabUtility.SaveAsPrefabAsset(go, prefabPath);
            Object.DestroyImmediate(go);
            return prefab;
        }

        private static GameObject CreateStaticHealerPrefab(string prefabPath, string spritePath, float scale)
        {
            Sprite sprite = AssetDatabase.LoadAssetAtPath<Sprite>(spritePath);
            GameObject go = new GameObject(Path.GetFileNameWithoutExtension(prefabPath));
            go.transform.localScale = Vector3.one * scale;
            SpriteRenderer sr = go.AddComponent<SpriteRenderer>();
            sr.sprite = sprite;
            sr.sortingOrder = 6;
            go.AddComponent<EnemyController>();

            GameObject prefab = PrefabUtility.SaveAsPrefabAsset(go, prefabPath);
            Object.DestroyImmediate(go);
            return prefab;
        }

        private static TowerData CreateOrUpdateTowerData(
            string path, string id, string displayName, TowerType type, DamageType dmgType,
            int cost, float dmg, float fireRate, float range, float projSpeed,
            float aoe, float slowPct, float slowDur, float poisonDps, float poisonDur,
            GameObject towerPrefab, GameObject projPrefab, GameObject impactPrefab)
        {
            TowerData data = AssetDatabase.LoadAssetAtPath<TowerData>(path);
            if (data == null)
            {
                data = ScriptableObject.CreateInstance<TowerData>();
                AssetDatabase.CreateAsset(data, path);
            }
            data.towerId = id;
            data.displayName = displayName;
            data.towerType = type;
            data.damageType = dmgType;
            data.buildCost = cost;
            data.damage = dmg;
            data.fireRate = fireRate;
            data.range = range;
            data.projectileSpeed = projSpeed;
            data.aoeRadius = aoe;
            data.slowPercent = slowPct;
            data.slowDuration = slowDur;
            data.poisonDps = poisonDps;
            data.poisonDuration = poisonDur;
            data.towerPrefab = towerPrefab;
            data.projectilePrefab = projPrefab;
            data.impactVfxPrefab = impactPrefab;
            data.impactVfxLifetime = 0.45f;
            EditorUtility.SetDirty(data);
            return data;
        }

        private static EnemyData CreateOrUpdateEnemyData(
            string path, string id, string displayName, EnemyType type,
            float hp, float speed, int gold, int livesDmg, float physReduction, float healAmt, float healRad,
            GameObject prefab)
        {
            EnemyData data = AssetDatabase.LoadAssetAtPath<EnemyData>(path);
            if (data == null)
            {
                data = ScriptableObject.CreateInstance<EnemyData>();
                AssetDatabase.CreateAsset(data, path);
            }
            data.enemyId = id;
            data.displayName = displayName;
            data.enemyType = type;
            data.maxHealth = hp;
            data.moveSpeed = speed;
            data.goldReward = gold;
            data.livesDamage = livesDmg;
            data.physicalDamageReduction = physReduction;
            data.healAmount = healAmt;
            data.healRadius = healRad;
            data.enemyPrefab = prefab;
            EditorUtility.SetDirty(data);
            return data;
        }

        private static void BuildLevel1Scene(TowerData[] towers, EnemyData goblin, EnemyData imp, EnemyData knight, EnemyData healer, EnemyData boss)
        {
            var scene = EditorSceneManager.NewScene(NewSceneSetup.EmptyScene, NewSceneMode.Single);

            // 1. 2D Camera
            GameObject camObj = new GameObject("Main Camera");
            camObj.tag = "MainCamera";
            Camera cam = camObj.AddComponent<Camera>();
            cam.orthographic = true;
            cam.orthographicSize = 5.4f;
            cam.clearFlags = CameraClearFlags.SolidColor;
            cam.backgroundColor = new Color(0.28f, 0.56f, 0.22f);
            camObj.transform.position = new Vector3(0f, 0f, -10f);
            camObj.AddComponent<AudioListener>();

            // 2. Grass Background Grid using tile_grass.png
            Sprite grassSprite = AssetDatabase.LoadAssetAtPath<Sprite>("Assets/Sprites/Environment/tile_grass.png");
            Sprite roadSprite = AssetDatabase.LoadAssetAtPath<Sprite>("Assets/Sprites/Environment/tile_road.png");
            Sprite slotSprite = AssetDatabase.LoadAssetAtPath<Sprite>("Assets/Sprites/Environment/build_slot.png");
            Sprite castleSprite = AssetDatabase.LoadAssetAtPath<Sprite>("Assets/Sprites/Environment/castle_base.png");

            GameObject envRoot = new GameObject("Environment");
            if (grassSprite != null)
            {
                float tileW = grassSprite.bounds.size.x * 0.92f;
                float tileH = grassSprite.bounds.size.y * 0.85f;
                for (float x = -10f; x <= 10.5f; x += tileW)
                {
                    for (float y = -6f; y <= 6.5f; y += tileH)
                    {
                        GameObject g = new GameObject("Grass");
                        g.transform.SetParent(envRoot.transform);
                        g.transform.position = new Vector3(x, y, 0f);
                        SpriteRenderer sr = g.AddComponent<SpriteRenderer>();
                        sr.sprite = grassSprite;
                        sr.sortingOrder = 0;
                    }
                }
            }

            // 3. Waypoints + Tiled Cobblestone Road + Castle Base
            GameObject wpRoot = new GameObject("Waypoints");
            Vector3[] wpPositions =
            {
                new Vector3(-8.5f, 2.2f, 0f),
                new Vector3(-3.0f, 2.2f, 0f),
                new Vector3(-3.0f, -2.0f, 0f),
                new Vector3(3.2f, -2.0f, 0f),
                new Vector3(3.2f, 1.4f, 0f),
                new Vector3(7.6f, 1.4f, 0f)
            };

            Transform[] waypoints = new Transform[wpPositions.Length];
            for (int i = 0; i < wpPositions.Length; i++)
            {
                GameObject wp = new GameObject($"WP_{i}");
                wp.transform.SetParent(wpRoot.transform);
                wp.transform.position = wpPositions[i];
                waypoints[i] = wp.transform;
            }

            if (roadSprite != null)
            {
                GameObject roadRoot = new GameObject("Road");
                roadRoot.transform.SetParent(envRoot.transform);
                for (int i = 0; i < wpPositions.Length - 1; i++)
                {
                    Vector3 a = wpPositions[i];
                    Vector3 b = wpPositions[i + 1];
                    float dist = Vector3.Distance(a, b);
                    bool horizontal = Mathf.Abs(b.x - a.x) > Mathf.Abs(b.y - a.y);
                    int steps = Mathf.Max(2, Mathf.CeilToInt(dist / 0.85f));
                    for (int s = 0; s <= steps; s++)
                    {
                        Vector3 pos = Vector3.Lerp(a, b, s / (float)steps);
                        GameObject r = new GameObject($"Road_{i}_{s}");
                        r.transform.SetParent(roadRoot.transform);
                        r.transform.position = pos;
                        r.transform.localScale = Vector3.one * 0.62f;
                        if (horizontal) r.transform.rotation = Quaternion.Euler(0f, 0f, 90f);
                        SpriteRenderer sr = r.AddComponent<SpriteRenderer>();
                        sr.sprite = roadSprite;
                        sr.sortingOrder = 1;
                    }
                }
            }

            if (castleSprite != null)
            {
                GameObject castle = new GameObject("CastleBase");
                castle.transform.SetParent(envRoot.transform);
                castle.transform.position = wpPositions[wpPositions.Length - 1] + new Vector3(0.4f, 0.35f, 0f);
                castle.transform.localScale = Vector3.one * 1.15f;
                SpriteRenderer csr = castle.AddComponent<SpriteRenderer>();
                csr.sprite = castleSprite;
                csr.sortingOrder = 3;
            }

            // 4. Managers (with 5 rich waves using all 5 enemy types + TowerSelector + Perks + ActiveSkills + Quests)
            GameObject managers = new GameObject("Managers");
            managers.AddComponent<EconomyManager>();
            managers.AddComponent<LevelManager>();
            managers.AddComponent<SaveManager>();
            managers.AddComponent<AudioManager>();
            managers.AddComponent<MonetizationManager>();
            managers.AddComponent<PerkManager>();
            managers.AddComponent<ActiveSkillManager>();
            managers.AddComponent<QuestManager>();
            TowerSelector selector = managers.AddComponent<TowerSelector>();
            WaveSpawner spawner = managers.AddComponent<WaveSpawner>();

            SerializedObject selSO = new SerializedObject(selector);
            SerializedProperty arr = selSO.FindProperty("availableTowers");
            arr.arraySize = towers.Length;
            for (int i = 0; i < towers.Length; i++) arr.GetArrayElementAtIndex(i).objectReferenceValue = towers[i];
            selSO.ApplyModifiedPropertiesWithoutUndo();

            SerializedObject spSO = new SerializedObject(spawner);
            SerializedProperty wpProp = spSO.FindProperty("waypoints");
            wpProp.arraySize = waypoints.Length;
            for (int i = 0; i < waypoints.Length; i++) wpProp.GetArrayElementAtIndex(i).objectReferenceValue = waypoints[i];

            SerializedProperty wavesProp = spSO.FindProperty("waves");
            wavesProp.arraySize = 5;
            SetWaveGroup(wavesProp, 0, new[] { (goblin, 6, 1.0f) });
            SetWaveGroup(wavesProp, 1, new[] { (imp, 7, 0.75f) });
            SetWaveGroup(wavesProp, 2, new[] { (knight, 4, 1.4f), (goblin, 5, 0.8f) });
            SetWaveGroup(wavesProp, 3, new[] { (knight, 3, 1.3f), (healer, 2, 1.8f), (imp, 6, 0.7f) });
            SetWaveGroup(wavesProp, 4, new[] { (boss, 1, 1.0f), (healer, 2, 2.0f) });
            spSO.ApplyModifiedPropertiesWithoutUndo();

            // 5. 6 Stone Build Slots with BoxCollider2D (2 Wind slots, 2 AncientStone slots, 2 Normal slots)
            GameObject slotsRoot = new GameObject("BuildSlots");
            Vector3[] slotPositions =
            {
                new Vector3(-5.2f, 0.6f, 0f),
                new Vector3(-1.2f, 0.4f, 0f),
                new Vector3(-1.2f, -3.4f, 0f),
                new Vector3(1.5f, -0.3f, 0f),
                new Vector3(5.0f, -0.3f, 0f),
                new Vector3(5.0f, 3.0f, 0f)
            };
            TileBuffType[] buffs = { TileBuffType.None, TileBuffType.Wind, TileBuffType.None, TileBuffType.AncientStone, TileBuffType.Wind, TileBuffType.AncientStone };

            for (int i = 0; i < slotPositions.Length; i++)
            {
                GameObject slot = new GameObject($"BuildSlot_{i}");
                slot.transform.SetParent(slotsRoot.transform);
                slot.transform.position = slotPositions[i];
                slot.transform.localScale = Vector3.one * 0.78f;

                SpriteRenderer sr = slot.AddComponent<SpriteRenderer>();
                sr.sprite = slotSprite;
                sr.sortingOrder = 2;
                if (buffs[i] == TileBuffType.Wind) sr.color = new Color(0.82f, 1f, 0.96f);
                else if (buffs[i] == TileBuffType.AncientStone) sr.color = new Color(1f, 0.93f, 0.75f);

                BoxCollider2D col = slot.AddComponent<BoxCollider2D>();
                col.size = new Vector2(1.5f, 1.2f);

                BuildSlot bs = slot.AddComponent<BuildSlot>();
                SerializedObject bsSO = new SerializedObject(bs);
                bsSO.FindProperty("defaultTower").objectReferenceValue = towers[0];
                bsSO.FindProperty("tileBuff").enumValueIndex = (int)buffs[i];
                bsSO.ApplyModifiedPropertiesWithoutUndo();
            }

            // 6. EventSystem + Canvas HUD (Top stats + Bottom 4-Tower Selector + Speed & Early Wave Buttons)
            GameObject esObj = new GameObject("EventSystem");
            esObj.AddComponent<EventSystem>();
            esObj.AddComponent<StandaloneInputModule>();

            GameObject canvasObj = new GameObject("Canvas");
            Canvas canvas = canvasObj.AddComponent<Canvas>();
            canvas.renderMode = RenderMode.ScreenSpaceOverlay;
            CanvasScaler scaler = canvasObj.AddComponent<CanvasScaler>();
            scaler.uiScaleMode = CanvasScaler.ScaleMode.ScaleWithScreenSize;
            scaler.referenceResolution = new Vector2(1280, 720);
            canvasObj.AddComponent<GraphicRaycaster>();
            UIManager uiManager = canvasObj.AddComponent<UIManager>();

            Text goldText = CreateHudText(canvasObj.transform, "GoldText", new Vector2(-260, -32), "Gold: 100");
            Text livesText = CreateHudText(canvasObj.transform, "LivesText", new Vector2(0, -32), "Lives: 20");
            Text waveText = CreateHudText(canvasObj.transform, "WaveText", new Vector2(260, -32), "Wave: 0/5");

            SerializedObject uiSO = new SerializedObject(uiManager);
            uiSO.FindProperty("goldText").objectReferenceValue = goldText;
            uiSO.FindProperty("livesText").objectReferenceValue = livesText;
            uiSO.FindProperty("waveText").objectReferenceValue = waveText;
            uiSO.ApplyModifiedPropertiesWithoutUndo();

            // Tower Selection Buttons (Bottom Center)
            string[] btnLabels = { "Cung (50g)", "Pháo (100g)", "Băng (75g)", "Độc (90g)" };
            Color[] btnColors = { new Color(0.55f, 0.35f, 0.18f), new Color(0.4f, 0.42f, 0.46f), new Color(0.18f, 0.55f, 0.85f), new Color(0.22f, 0.62f, 0.28f) };
            for (int i = 0; i < 4; i++)
            {
                int idx = i;
                Button btn = CreateHudButton(canvasObj.transform, $"BtnTower_{i}", new Vector2(-240 + i * 160, 44), new Vector2(145, 52), btnLabels[i], btnColors[i]);
                UnityEditor.Events.UnityEventTools.AddIntPersistentListener(btn.onClick, selector.SelectTower, idx);
            }

            Button speedBtn = CreateHudButton(canvasObj.transform, "BtnSpeed", new Vector2(470, 44), new Vector2(90, 52), "1x/2x", new Color(0.22f, 0.25f, 0.35f));
            UnityEditor.Events.UnityEventTools.AddVoidPersistentListener(speedBtn.onClick, uiManager.ToggleSpeed);

            Button earlyBtn = CreateHudButton(canvasObj.transform, "BtnEarlyWave", new Vector2(-470, 44), new Vector2(150, 52), "Gọi Wave (+15g)", new Color(0.75f, 0.45f, 0.12f));
            UnityEditor.Events.UnityEventTools.AddVoidPersistentListener(earlyBtn.onClick, spawner.CallNextWaveEarly);

            string scenePath = "Assets/Scenes/Level_1.unity";
            EditorSceneManager.SaveScene(scene, scenePath);

            // Register Level_1 as build scene 0
            EditorBuildSettings.scenes = new[] { new EditorBuildSettingsScene(scenePath, true) };
        }

        private static void SetWaveGroup(SerializedProperty wavesProp, int waveIdx, (EnemyData data, int count, float interval)[] groups)
        {
            SerializedProperty groupsProp = wavesProp.GetArrayElementAtIndex(waveIdx).FindPropertyRelative("groups");
            groupsProp.arraySize = groups.Length;
            for (int g = 0; g < groups.Length; g++)
            {
                SerializedProperty elem = groupsProp.GetArrayElementAtIndex(g);
                elem.FindPropertyRelative("enemyData").objectReferenceValue = groups[g].data;
                elem.FindPropertyRelative("count").intValue = groups[g].count;
                elem.FindPropertyRelative("interval").floatValue = groups[g].interval;
            }
        }

        private static Text CreateHudText(Transform parent, string name, Vector2 anchoredPos, string defaultText)
        {
            GameObject obj = new GameObject(name);
            obj.transform.SetParent(parent, false);
            RectTransform rt = obj.AddComponent<RectTransform>();
            rt.anchorMin = new Vector2(0.5f, 1f);
            rt.anchorMax = new Vector2(0.5f, 1f);
            rt.anchoredPosition = anchoredPos;
            rt.sizeDelta = new Vector2(220, 44);

            Text txt = obj.AddComponent<Text>();
            txt.text = defaultText;
            txt.fontSize = 26;
            txt.fontStyle = FontStyle.Bold;
            txt.alignment = TextAnchor.MiddleCenter;
            txt.color = Color.white;
            Outline outline = obj.AddComponent<Outline>();
            outline.effectColor = Color.black;
            outline.effectDistance = new Vector2(2, -2);
            return txt;
        }

        private static Button CreateHudButton(Transform parent, string name, Vector2 anchoredPos, Vector2 size, string label, Color bgColor)
        {
            GameObject obj = new GameObject(name);
            obj.transform.SetParent(parent, false);
            RectTransform rt = obj.AddComponent<RectTransform>();
            rt.anchorMin = new Vector2(0.5f, 0f);
            rt.anchorMax = new Vector2(0.5f, 0f);
            rt.anchoredPosition = anchoredPos;
            rt.sizeDelta = size;

            Image img = obj.AddComponent<Image>();
            img.color = bgColor;
            Button btn = obj.AddComponent<Button>();

            GameObject txtObj = new GameObject("Label");
            txtObj.transform.SetParent(obj.transform, false);
            RectTransform trt = txtObj.AddComponent<RectTransform>();
            trt.anchorMin = Vector2.zero;
            trt.anchorMax = Vector2.one;
            trt.offsetMin = Vector2.zero;
            trt.offsetMax = Vector2.zero;

            Text txt = txtObj.AddComponent<Text>();
            txt.text = label;
            txt.fontSize = 18;
            txt.fontStyle = FontStyle.Bold;
            txt.alignment = TextAnchor.MiddleCenter;
            txt.color = Color.white;
            return btn;
        }
    }
}
