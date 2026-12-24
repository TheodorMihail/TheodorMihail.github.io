---
title: Orbit Flint
tagline: An arcade shooter with a world-based Campaign and a rogue-like Expedition
role: Solo developer
year: '2025'
status: Released on Google Play
blurb: 'A Unity arcade shooter with two ways to play: a Campaign of worlds with their own enemies, hazards and bosses, and a rogue-like Expedition across a branching map. Talents, rolled gear and a rotating shop carry progress between fights.'
tags:
  - Campaign Worlds
  - Rogue-like Expedition
  - Loot & Equipment
  - Talent Tree
  - Shop
  - Hazards
  - Boss Fights
tech:
  - Unity 6
  - Zenject
  - UniTask
  - Addressables
  - Object Pooling
  - SOLID
  - MVC
playUrl: /play/orbit-flint/
storeUrl: https://play.google.com/store/apps/details?id=com.mkthstudio.orbitflint
cover: ../../assets/projects/orbit-flint/gameplay.png
gallery:
  - ../../assets/projects/orbit-flint/gameplay.png
  - ../../assets/projects/orbit-flint/boss.png
  - ../../assets/projects/orbit-flint/ember.png
  - ../../assets/projects/orbit-flint/colony.png
  - ../../assets/projects/orbit-flint/campaign.png
  - ../../assets/projects/orbit-flint/campaign-ember.png
  - ../../assets/projects/orbit-flint/talents.png
  - ../../assets/projects/orbit-flint/market.png
  - ../../assets/projects/orbit-flint/expedition-outpost.png
  - ../../assets/projects/orbit-flint/expedition-map.png
  - ../../assets/projects/orbit-flint/expedition-event.png
highlights:
  - Interface-driven throughout, so every system is substitutable, including under test
  - Game modes are rule sets behind one interface, so gameplay code never branches on the mode
  - Lifecycle interfaces let managers and services hook into different phases of the game
  - The UI is implemented entirely separately from the rest of the game
  - No singletons, no static state and no dependency lookups inside the scene, every dependency is injected
order: 1
---

## The game

- **Colony**
  - Is the home screen, an animated base where each building opens a part of the game
- **Campaign**
  - Is divided into worlds, each with its own scenery, music, enemies, hazards and bosses
  - A level panel shows what a level holds before it is launched
- **Expedition**
  - Is a rogue-like run across a branching map of fights, shops and events, ending in a boss
  - Starts from an outpost of its own, with gear and perks that last only for the run
  - A run resumes where it was left, including in the middle of a fight
  - Finished runs score on a weekly leaderboard, with rewards when the week ends
- **Presentation**
  - Mission-control radio chatter reacts to what happens in a fight
  - Every scenery is built from layers that drift, turn and shift with the pointer
  - Keyboard or on-screen touch controls are picked per platform

## Architecture

Built on [BaseArchitecture](https://github.com/TheodorMihail/BaseArchitecture), consumed as a
versioned UPM package, so framework code stays separate from game code.

- **Communication**
  - Facts travel over a message bus as past-tense messages, so a publisher never knows who reacts
  - Commands and queries are direct calls on injected interfaces
- **Flow**
  - Each scene is driven by its own state machine and divided into discrete states
  - Lifecycle work runs through `IGameInitializeListener`, `IGameStartListener` and
    `IGameEndListener`, so states orchestrate and managers participate
  - Each game mode supplies its own rules behind one interface, so the Campaign and the
    Expedition share the same combat code
- **Structure**
  - Responsibilities follow SOLID, so each manager, service and component owns a single concern
    and depends on abstractions rather than implementations
  - Managers are split by scope, project-wide ones persisting across scenes and scene-scoped ones
    bound to their own state machine
  - Managers delegate to services, bound in subcontainers owned by the manager that uses them
    rather than in the scene-wide container, so a collaborator is never visible to systems with
    no business using it
  - Ships are assembled from interchangeable components covering movement, weapon, attack pattern
    and behaviour, so a new enemy is a different combination rather than a new class
  - UI is decoupled through MVC, with each screen element its own self-contained component, and
    screens are shared between modes where the design is the same
- **Data**
  - ScriptableObjects configure almost every in-game entity, read through repositories
  - A world is one definition that drives its scenery, its music and its difficulty
  - Each save blob is versioned on its own and kept per mode, so a content change discards only
    the data it invalidates
- **Performance**
  - The important processes are awaitable, built on UniTask
  - Object pooling for ships, projectiles, hazards, pickups and effects
  - Assembly definitions split the codebase to keep compile times down

## Progression

- **Levels**
  - Are composed of enemy waves
  - A star rating, scored on damage taken against per-level thresholds, gates progression to the
    next one
- **Talents**
  - Are permanent stat upgrades bought with currency
  - Further ranks unlock with each world, and spent ranks can be refunded freely
- **Equipment**
  - Rarity-tiered loot with randomly rolled affixes, covering offence, survivability and weapon
    handling such as ammo capacity and reload speed
  - Equipped to one of several dedicated equipment slots
- **Shop**
  - Stock is rolled from the unlocked worlds and restocks on a real-time timer, or at once for a
    price
  - One shop screen serves both the Campaign and the Expedition, each with its own stock rules
- **Loot**
  - Resolves as a single weighted roll per kill, so a kill can never grant more than one reward
  - A long run of drops without a Legendary ends in a guaranteed one
  - Unwanted items sell back for currency at a per-rarity rate

Talents, equipment and powerups all combine flat and percentage bonuses, with a guaranteed floor so
stacked maluses cannot zero out or invert a stat.

## Combat

- **Waves**
  - Are built from a set of procedural formation templates
  - Expedition fights are generated from a wave budget that grows with depth
  - Are formed of different enemy types, each with their own behaviour and stats
- **Enemy abilities**
  - Some enemies dive at the ship, lay mines, shield their neighbours or break apart into smaller
    ships when destroyed
  - Abilities are components, so they combine freely with any movement and weapon
- **Hazards**
  - Cross or strike the play area alongside the waves, and are authored per wave
  - Dangerous ones telegraph first, marking the lane they are about to hit
  - Some can be shot down for a guaranteed reward, others can only be avoided
- **Shooting**
  - Attack patterns are separate components behind a common weapon interface, so a ship's firing
    style is composed rather than branched on
  - Damage carries its source, keeping the projectile and damage systems independent of who fired
  - Hits can roll critical, surfaced through its own HUD indicator
- **Impact feedback**
  - Hits flash the struck ship and shake the camera
  - Applied through a dedicated service, so entities never reach for the camera or each other
- **Ammo**
  - Weapons hold a magazine and reload when it empties, so sustained fire has a cost
  - Capacity and reload speed are stats, so talents and affixes can improve them
- **Boss fights**
  - Are flagged as their own wave type and announced explicitly on the HUD
  - Boss health is broadcast to the HUD rather than read from the boss
  - Bosses move through phases, changing how they shoot and calling in reinforcements as they
    lose health
- **Powerups**
  - Are timed or instant pickups applied as temporary bonuses
  - While active, they have dedicated indicators and timers on the HUD

## Tooling

- **Level Generator** and waves visualizer windows for authoring levels from formation templates
- **Power report** that rates the player against each level, for balance checks
- **UI preview commands** that render screens to images without entering Play Mode
- **Animation tools** for turning a sliced sprite sheet into looping clips and their controllers
- Custom spaceship inspector displaying live stats during play
- Shortcuts for creating config assets in the selected folder
- Debug cheats for progression and testing, compiled only into the Editor and development builds

## Testing

Unity Test Framework with NSubstitute and Zenject.

- **EditMode** covers the managers, services, rule sets, state machines, repositories and stat
  calculations
- **PlayMode** covers the systems that only make sense with a running loop, including async
  UniTask flows
