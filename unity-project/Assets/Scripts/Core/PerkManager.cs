using System;
using System.Collections.Generic;
using UnityEngine;

namespace TowerDefense.Core
{
    public enum PerkType
    {
        GlobalDamageUp,     // +15% all tower damage
        GlobalFireRateUp,   // +15% all tower fire rate
        GoldRush,           // +2 bonus gold per kill
        InstantGold         // +40 gold immediately
    }

    public class PerkManager : MonoBehaviour
    {
        public static PerkManager Instance { get; private set; }

        public float DamageMultiplier { get; private set; } = 1f;
        public float FireRateMultiplier { get; private set; } = 1f;
        public int BonusGoldPerKill { get; private set; } = 0;

        public event Action OnPerksUpdated;

        private void Awake()
        {
            if (Instance != null && Instance != this)
            {
                Destroy(gameObject);
                return;
            }
            Instance = this;
        }

        public List<PerkType> GetRandomPerkChoices(int count = 3)
        {
            List<PerkType> pool = new List<PerkType>
            {
                PerkType.GlobalDamageUp,
                PerkType.GlobalFireRateUp,
                PerkType.GoldRush,
                PerkType.InstantGold
            };

            List<PerkType> choices = new List<PerkType>();
            for (int i = 0; i < count && pool.Count > 0; i++)
            {
                int idx = UnityEngine.Random.Range(0, pool.Count);
                choices.Add(pool[idx]);
                pool.RemoveAt(idx);
            }
            return choices;
        }

        public void ApplyPerk(PerkType perk)
        {
            switch (perk)
            {
                case PerkType.GlobalDamageUp:
                    DamageMultiplier += 0.15f;
                    break;
                case PerkType.GlobalFireRateUp:
                    FireRateMultiplier += 0.15f;
                    break;
                case PerkType.GoldRush:
                    BonusGoldPerKill += 2;
                    break;
                case PerkType.InstantGold:
                    if (EconomyManager.Instance != null)
                        EconomyManager.Instance.AddGold(40);
                    break;
            }
            OnPerksUpdated?.Invoke();
        }
    }
}
