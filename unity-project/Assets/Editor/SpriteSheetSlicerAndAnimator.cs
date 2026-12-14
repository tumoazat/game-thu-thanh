using System.Collections.Generic;
using System.IO;
using System.Linq;
using UnityEditor;
using UnityEditor.Animations;
using UnityEngine;
using TowerDefense.Gameplay;

namespace TowerDefense.Editor
{
    public static class SpriteSheetSlicerAndAnimator
    {
        [MenuItem("TowerDefense/Slice Sprites & Apply to Scene")]
        public static void SliceAndApply()
        {
            Directory.CreateDirectory("Assets/Animations");

            // 1. Slice sprite sheets
            Sprite[] towerSprites = SliceGrid("Assets/Sprites/towers_sheet.jpg", 4, 1);
            Sprite[] enemyAnimSprites = SliceGrid("Assets/Sprites/enemies_anim_sheet.jpg", 4, 4);
            Sprite[] defenderAnimSprites = SliceGrid("Assets/Sprites/defenders_anim_sheet.jpg", 4, 4);
            Sprite[] envSprites = SliceGrid("Assets/Sprites/environment_sheet.jpg", 2, 2);

            // 2. Create Animator Controllers for Archer (row 0 of defenders) & Goblin (row 0 of enemies)
            AnimatorController archerAnim = CreateRowAnimator("Assets/Animations/ArcherAnim.controller", "ArcherIdle", defenderAnimSprites, 0, 4);
            AnimatorController goblinAnim = CreateRowAnimator("Assets/Animations/GoblinWalk.controller", "GoblinWalk", enemyAnimSprites, 0, 4);

            // 3. Apply sprites to Prefabs
            if (towerSprites.Length > 0)
            {
                ApplySpriteToPrefab("Assets/Prefabs/ArcherTower.prefab", towerSprites[0], archerAnim);
            }
            if (enemyAnimSprites.Length > 0)
            {
                ApplySpriteToPrefab("Assets/Prefabs/NormalEnemy.prefab", enemyAnimSprites[0], goblinAnim);
            }

            // 4. Apply BuildSlot sprite from environment_sheet (index 2 = build slot pad)
            if (envSprites.Length >= 3)
            {
                foreach (BuildSlot slot in Object.FindObjectsByType<BuildSlot>(FindObjectsSortMode.None))
                {
                    MeshRenderer mr = slot.GetComponent<MeshRenderer>();
                    if (mr != null) Object.DestroyImmediate(mr);
                    MeshFilter mf = slot.GetComponent<MeshFilter>();
                    if (mf != null) Object.DestroyImmediate(mf);

                    SpriteRenderer sr = slot.GetComponent<SpriteRenderer>();
                    if (sr == null) sr = slot.gameObject.AddComponent<SpriteRenderer>();
                    sr.sprite = envSprites[2];
                    sr.sortingOrder = 1;
                }
            }

            AssetDatabase.SaveAssets();
            Debug.Log("[SpriteSheetSlicerAndAnimator] Sliced sprites, created animations, and applied to scene!");
        }

        private static Sprite[] SliceGrid(string assetPath, int cols, int rows)
        {
            TextureImporter importer = AssetImporter.GetAtPath(assetPath) as TextureImporter;
            if (importer == null) return new Sprite[0];

            importer.textureType = TextureImporterType.Sprite;
            importer.spriteImportMode = SpriteImportMode.Multiple;
            importer.isReadable = true;
            importer.SaveAndReimport();

            Texture2D tex = AssetDatabase.LoadAssetAtPath<Texture2D>(assetPath);
            if (tex == null) return new Sprite[0];

            int cellW = tex.width / cols;
            int cellH = tex.height / rows;

            var metas = new List<SpriteMetaData>();
            for (int r = 0; r < rows; r++)
            {
                for (int c = 0; c < cols; c++)
                {
                    int y = tex.height - (r + 1) * cellH;
                    metas.Add(new SpriteMetaData
                    {
                        name = $"{Path.GetFileNameWithoutExtension(assetPath)}_{r}_{c}",
                        rect = new Rect(c * cellW, y, cellW, cellH),
                        alignment = (int)SpriteAlignment.Center,
                        pivot = new Vector2(0.5f, 0.5f)
                    });
                }
            }

            importer.spritesheet = metas.ToArray();
            EditorUtility.SetDirty(importer);
            importer.SaveAndReimport();

            return AssetDatabase.LoadAllAssetsAtPath(assetPath).OfType<Sprite>().ToArray();
        }

        private static AnimatorController CreateRowAnimator(string controllerPath, string clipName, Sprite[] allSprites, int row, int cols)
        {
            if (allSprites.Length < (row + 1) * cols) return null;

            AnimationClip clip = new AnimationClip { frameRate = 6f };
            var binding = EditorCurveBinding.PPtrCurve("", typeof(SpriteRenderer), "m_Sprite");
            var keyframes = new ObjectReferenceKeyframe[cols];
            for (int i = 0; i < cols; i++)
            {
                keyframes[i] = new ObjectReferenceKeyframe
                {
                    time = i / 6f,
                    value = allSprites[row * cols + i]
                };
            }
            AnimationUtility.SetObjectReferenceCurve(clip, binding, keyframes);

            AnimationClipSettings settings = AnimationUtility.GetAnimationClipSettings(clip);
            settings.loopTime = true;
            AnimationUtility.SetAnimationClipSettings(clip, settings);

            string clipPath = $"Assets/Animations/{clipName}.anim";
            AssetDatabase.CreateAsset(clip, clipPath);

            AnimatorController controller = AnimatorController.CreateAnimatorControllerAtPath(controllerPath);
            controller.AddMotion(clip);
            return controller;
        }

        private static void ApplySpriteToPrefab(string prefabPath, Sprite sprite, AnimatorController animController)
        {
            GameObject prefab = AssetDatabase.LoadAssetAtPath<GameObject>(prefabPath);
            if (prefab == null) return;

            GameObject instance = PrefabUtility.InstantiatePrefab(prefab) as GameObject;
            if (instance == null) return;

            MeshRenderer mr = instance.GetComponent<MeshRenderer>();
            if (mr != null) Object.DestroyImmediate(mr);
            MeshFilter mf = instance.GetComponent<MeshFilter>();
            if (mf != null) Object.DestroyImmediate(mf);

            SpriteRenderer sr = instance.GetComponent<SpriteRenderer>();
            if (sr == null) sr = instance.AddComponent<SpriteRenderer>();
            sr.sprite = sprite;
            sr.sortingOrder = 2;

            if (animController != null)
            {
                Animator anim = instance.GetComponent<Animator>();
                if (anim == null) anim = instance.AddComponent<Animator>();
                anim.runtimeAnimatorController = animController;
            }

            PrefabUtility.SaveAsPrefabAsset(instance, prefabPath);
            Object.DestroyImmediate(instance);
        }
    }
}
