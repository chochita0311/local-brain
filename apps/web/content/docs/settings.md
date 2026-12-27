Settings manages application preferences, connected sources, search, synchronization, and storage. Open it with the gear (**Settings**) or **⌘,**.

Saved choices appear while Settings checks their current state. Controls that need the read result stay unavailable until it finishes. A read error remains visible when you change sections; after resolving the reported problem, choose **Reload** (`다시 불러오기`). An unreadable profile list does not mean that profiles were removed.

If LocalBrain reports that settings are unavailable, check the application installation or development build, then reload. If a save result cannot be confirmed, reload and check the saved value before trying again. LocalBrain does not automatically repeat a save whose result is uncertain.

If first-use setup cannot open, its preparation screen also offers **Reload**. This reloads the current setup page; it does not register sources or finish setup.

## At a glance

| Section | What it controls | How changes apply |
| --- | --- | --- |
| General (`일반`) | Startup screen and time zone | Selection saves automatically; timing is described below. |
| Session Sources (`세션 소스`) | Codex and Claude Code profiles and record locations | Add or save a profile explicitly. |
| Local Context | Selected folders, files, and optional Apple Notes | Add a source explicitly. |
| Search Model (`검색 모델`) | Optional local AI search | Run model and folder actions explicitly; completing minimum-relevance input saves it automatically. |
| Synchronization (`동기화`) | Independent Session and document schedules | Selection saves automatically. |
| Storage (`저장공간`) | Locations, size, backup, restore, and cache cleanup | Start each operation explicitly. |

Jump to [General](#General), [Session sources](#Session-sources), [Local Context](#Local-Context), [Search model](#Search-model), [Synchronization](#Synchronization), or [Storage](#Storage).

## General

Choose **Sessions Dashboard**, **Sessions**, or **Local Context** as your startup screen. The default is Sessions; a change applies on the next app launch.

Time zone offers **UTC** and **Asia/Seoul**. A different valid value saved previously remains until you replace it. On the next navigation or reload, the choice changes Session, conversation, and Constellation time displays and the dashboard's date ranges and daily, weekly, or monthly grouping. A record near midnight may move to a different displayed date. Original timestamps, the system clock, and saved synchronization intervals stay unchanged. Session and Local Context collection timers keep their own elapsed-time behavior.

For example, an activity at **00:30 on the 19th in Asia/Seoul** is **15:30 on the 18th in UTC**, so the dashboard groups it under the corresponding local date.

Saved preferences are retained between launches. Defaults apply to settings that have not been configured.

## Session sources

1. Choose **Add profile** (`프로필 추가`) and select **Tool**: Codex or Claude Code.
2. Enter a **Profile name** and agent **Home**. The normal record folder is `sessions` under a Codex home or `projects` under a Claude Code home.
3. If records live elsewhere, expand **Custom session folder** and choose the actual **Session folder**. Home is optional with an explicit custom record folder. This override stays fixed when Home changes; **Use default folder** restores the normal relationship.
4. Choose **Add** or **Save**. Browse and detected-profile suggestions only fill the editor; they do not register or collect anything by themselves.

Only the registered record folder is collected, not the full agent Home. Multiple profiles are supported; duplicate or overlapping record folders are rejected. Editing a label preserves the source's identity. Moving an existing profile's record location requires confirmation that it is the same profile and matching records at the new location.

Canceling or leaving this category discards an unsaved editor; Back in first-use setup preserves it. Drag a row handle, or use its arrow keys, to save source order.

**Unregister** requires confirmation. It excludes the source from collection and ordinary search, while keeping imported records and original files. The retained source can be registered again.

If Settings reports invalid profile values, correct the affected entries before editing profiles in the app. Other valid profiles remain eligible for sync. If the list changed since you opened it, reload it before saving.

## Local Context

Use **Add** to select a folder or file, then confirm registration. Apple Notes is optional and may request macOS permission. Folder collection reads supported Markdown documents; individual text, Markdown, and supported PDFs can also be connected. See [Local Contexts](/help/local-contexts) for reading and format limits.

**Connect Apple Notes** is below the folder/file form in **Add**. Once connected, **Apple Notes · Notes.app** appears in the main source list and Add hides the Notes connection area. Unregistering it restores that area.

Source order uses the same row-handle interaction. Canceling or leaving the editor discards its draft; setup Back preserves it.

**Unregister** requires confirmation. It stops collection and removes the source from search and browsing, clearing its search entries. LocalBrain keeps its saved source details and imported documents so you can register it again. Original files and Apple Notes stay unchanged.

## Search model

Keyword search works without a model. After a successful embedding-model download, AI search preparation starts automatically. The [Search guide](/help/search) explains setup, download requirements, and preparation states.

Model actions remain unavailable until their required model and search states are known. If search status cannot be checked, choose **Check again** (`다시 확인`). If all settings could not be loaded, use **Reload** (`다시 불러오기`) or allow the next status check to recover before starting an action.

Set **Minimum relevance** (`최소 관련도`) to a number from 0 to 1. Completing the input saves it automatically; **Restore default** (`기본값 복원`) returns to 0.45. A save failure offers **Save again** (`다시 저장`) beside the input. Concurrent changes require checking the current settings before retrying. Saved values apply to the next search; see the [Search guide](/help/search) for their meaning.

### Model storage and downloads

Below the installation state, enter a **Storage folder** (`저장 폴더`) or choose **Browse** (`찾아보기`). After **Check folder** (`폴더 확인`), connect an existing model with **Use this folder** (`이 폴더 사용`), or explicitly choose **Download to this folder** (`이 폴더에 다운로드`) when it is missing. The previous location stays active until verification/download succeeds. Existing files are never moved or deleted. This changes only embedding model files, leaving app data, registration metadata and private search indexes in their existing locations.

Public originals default to the shared Hugging Face Hub cache (normally `~/.cache/huggingface/hub`, respecting the configured Hugging Face cache). An explicitly selected embedding folder takes precedence for that model. App registration metadata stays in LocalBrain data; inference/kernel caches stay in LocalBrain cache. Connecting a complete cached model avoids another download. Status discovery checks local presence; connection and the worker verify integrity before use. App cache cleanup preserves shared originals.

Storage also shows a separately selected model folder when it is outside the default shared cache. After interruption, selecting the same folder again can reuse downloaded file pieces.

See [Search download guidance](/help/search) for resuming downloads, internet requirements, and privacy.

## Synchronization

Sessions and Local Context have separate schedules. Defaults are **10 minutes after Session collection finishes** and **30 minutes after Local Context collection finishes**.

Select **10, 20, 30, or 60 minutes**, or **Off** (`끄기`), for either source type. Selection saves that schedule only. Off keeps its interval and imported material; choosing minutes enables it. A valid previously saved custom interval remains displayed until changed. Changes affect the next scheduling decision, without interrupting an active collection.

Only connected sources are read while the application is running. **Quit** stops collection; closing the window leaves it running. Sessions also has a manual Sync button. Background completion keeps the current view in place; reopen or reload it to see new material. Enabled AI search updates its index when collected material changes.

## Storage

Storage shows each configured location and its logical regular-file size in **GiB** (1024³ bytes), which can differ from allocated disk space. A missing location is empty; unreadable and partially counted locations are labeled separately. Free space belongs to each location's actual volume; shared-volume figures appear once. The shared public model cache can include other models and applications. The app executable, source checkout, Python/Node/Rust tools and build caches are outside this summary; source builds need their own additional disk space.

| Stored material | Purpose |
| --- | --- |
| Application data | Imported records and application settings. |
| Cache | Generated data that can be rebuilt. |
| Shared public model cache | Downloaded weights, including files used by other models and tools. |

Original Session and document files remain at their registered source locations.

### Back up

Choose **Save backup** in **Settings → Storage** to create a backup ZIP. It includes a database snapshot, general settings, source settings, search settings, model registration metadata, and saved Terminal workspace metadata when present. It excludes original Session and document files, model weights, caches, logs, and external authentication information.

Terminal workspace recovery restores group metadata; it does not restore running terminal processes or screens or replay commands. Generated shell-integration startup files are excluded.

Backups contain saved application data. Keep backup archives separate from application installation files.

### Restore

1. Use a backup from the **same LocalBrain installation and computer**, with a database schema matching the installed application. Restore a different-schema backup using the application version that created it.
2. Expand **Restore from backup**, select the ZIP, and explicitly confirm replacement of saved data and settings.
3. Choose **Schedule restore**. Quit all running LocalBrain apps completely and stop any separate web server using the same data folder. Restart the application to apply the replacement.

A pre-restore copy is kept in the data directory's `recovery` folder, and the application rolls back if restoration fails. Restoring a backup does not restore excluded original files or download model weights.

### Clear caches

**Clear cache** removes inactive search caches created by LocalBrain. Original material and downloaded model files are preserved. The search cache can be rebuilt when AI search is enabled.
