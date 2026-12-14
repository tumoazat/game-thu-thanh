using System.IO;
using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.Rendering.Universal;

namespace TowerDefense.Editor
{
    public static class URP2DSetup
    {
        [MenuItem("TowerDefense/Setup URP 2D Render Pipeline")]
        public static void Setup()
        {
            Directory.CreateDirectory("Assets/Settings");

            string rendererPath = "Assets/Settings/URP2D_Renderer.asset";
            string pipelinePath = "Assets/Settings/URP2D_Pipeline.asset";

            Renderer2DData rendererData = AssetDatabase.LoadAssetAtPath<Renderer2DData>(rendererPath);
            if (rendererData == null)
            {
                rendererData = ScriptableObject.CreateInstance<Renderer2DData>();
                AssetDatabase.CreateAsset(rendererData, rendererPath);
            }

            UniversalRenderPipelineAsset urpAsset = AssetDatabase.LoadAssetAtPath<UniversalRenderPipelineAsset>(pipelinePath);
            if (urpAsset == null)
            {
                urpAsset = UniversalRenderPipelineAsset.Create(rendererData);
                AssetDatabase.CreateAsset(urpAsset, pipelinePath);
            }

            GraphicsSettings.defaultRenderPipeline = urpAsset;
            int prevQuality = QualitySettings.GetQualityLevel();
            int levelCount = QualitySettings.names.Length;
            for (int i = 0; i < levelCount; i++)
            {
                QualitySettings.SetQualityLevel(i, false);
                QualitySettings.renderPipeline = urpAsset;
            }
            QualitySettings.SetQualityLevel(prevQuality, true);

            // Ensure Main Camera has UniversalAdditionalCameraData & sprite renderers use unlit URP/2D or Sprites/Default
            if (Camera.main != null && Camera.main.GetComponent<UniversalAdditionalCameraData>() == null)
            {
                Camera.main.gameObject.AddComponent<UniversalAdditionalCameraData>();
            }

            EditorSceneManager.MarkSceneDirty(EditorSceneManager.GetActiveScene());
            EditorSceneManager.SaveOpenScenes();
            AssetDatabase.SaveAssets();
            Debug.Log("[URP2DSetup] Assigned URP 2D Render Pipeline Asset to Graphics & Quality settings!");
        }
    }
}
