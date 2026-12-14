using UnityEngine;

namespace TowerDefense.Core
{
    public class AudioManager : MonoBehaviour
    {
        public static AudioManager Instance { get; private set; }

        [Header("Audio Sources")]
        [SerializeField] private AudioSource musicSource;
        [SerializeField] private AudioSource sfxSource;

        [Header("Music Clips")]
        [SerializeField] private AudioClip menuMusic;
        [SerializeField] private AudioClip gameplayMusic;

        [Header("SFX Clips")]
        [SerializeField] private AudioClip shootSfx;
        [SerializeField] private AudioClip hitSfx;
        [SerializeField] private AudioClip enemyDeathSfx;
        [SerializeField] private AudioClip bossSpawnSfx;
        [SerializeField] private AudioClip winSfx;
        [SerializeField] private AudioClip loseSfx;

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

        private bool IsSoundEnabled => SaveManager.Instance == null || SaveManager.Instance.Data.settings.soundEnabled;
        private bool IsMusicEnabled => SaveManager.Instance == null || SaveManager.Instance.Data.settings.musicEnabled;

        public void PlayMenuMusic() => PlayMusic(menuMusic);
        public void PlayGameplayMusic() => PlayMusic(gameplayMusic);

        private void PlayMusic(AudioClip clip)
        {
            if (musicSource == null || clip == null) return;
            if (!IsMusicEnabled)
            {
                musicSource.Stop();
                return;
            }

            if (musicSource.clip == clip && musicSource.isPlaying) return;
            musicSource.clip = clip;
            musicSource.loop = true;
            musicSource.Play();
        }

        public void PlayShoot() => PlaySfx(shootSfx);
        public void PlayHit() => PlaySfx(hitSfx);
        public void PlayEnemyDeath() => PlaySfx(enemyDeathSfx);
        public void PlayBossSpawn() => PlaySfx(bossSpawnSfx);
        public void PlayWin() => PlaySfx(winSfx);
        public void PlayLose() => PlaySfx(loseSfx);

        private void PlaySfx(AudioClip clip)
        {
            if (!IsSoundEnabled || sfxSource == null || clip == null) return;
            sfxSource.PlayOneShot(clip);
        }
    }
}
