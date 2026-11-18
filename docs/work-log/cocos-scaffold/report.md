# cocos-scaffold 工程与验证报告

2026-11-18，在 win-orca 的 `cocos-scaffold` 分支，从中心提交 `ff8c843` 建立工程。Creator **3.8.8** 的两个发布构建都成功，微信主包 **1,907,848 字节**。编辑器自身的账号服务报错，未通过编辑器零错误验收。

## 环境

| 项目 | 实测版本与位置 |
| --- | --- |
| Cocos Dashboard | 2.2.2.1515，`C:\Program Files (x86)\CocosDashboard\CocosDashboard.exe` |
| Cocos Creator | Dashboard 安装清单与编辑器目录均只有 3.8.8，`C:\ProgramData\cocos\editors\Creator\3.8.8\CocosCreator.exe` |
| 微信开发者工具 | 2.02.2609250，`C:\Program Files (x86)\Tencent\微信web开发者工具\cli.bat` |
| Node / npm / Git | `node -v` → v24.14.1，`npm.cmd -v` → 11.11.0，`git --version` → 2.55.0.windows.5 |
| 浏览器 | 本机 Playwright 1.62.1 的 MCP 通过 stdio 运行，连接独立无头 Chrome。会话内置浏览器返回 `The browser access host is unavailable`。 |
| Cocos MCP / 作图 | 本会话未暴露 Cocos MCP。内置 `image_gen__imagegen` 已暴露，本任务没有生成美术素材。 |

安装来源核对了 Windows 卸载注册表、`~/.Cocos/profiles/editor.json`、安装目录与 CLI 文件。Orca 创建的工作区最初停在 `ae3bf02`，执行 `git fetch origin master` 和 `git switch -c cocos-scaffold ff8c843` 后，使用仓库自带的 Boot.ts。

## 工程配置

- 直接使用已安装版本的 `resources/templates/empty-2d` 实例化临时工程 `C:/work/tmp/shaobing-template-20261118-144824`。从临时工程复制 package.json、tsconfig.json 及 settings。模板没有自带 assets。原有 .gitignore 追加了 `.idea/`。
- 在 `settings/v2/packages/project.json` 设置 720×1280、Fit Width 开、Fit Height 关。两端产物的设计分辨率相同，策略值均为 4。tsconfig 保留对 `./temp/tsconfig.cocos.json` 的继承并启用 strict。
- 使用 3.8.8 自带的 `scene-2d.scene` 建立 Boot.scene。根场景下只有 Canvas，Canvas 下只有 Camera 与 Boot。Boot 引用编辑器为已有 Boot.ts 生成的组件标识。两个发布配置各包含一个场景，产物的 main 场景映射与启动路径也都只有 `db://assets/scenes/Boot.scene`。
- assets/resources 内含 ui、stage-stall、fx，四个脚本分层目录和各空素材目录均含 .gitkeep。四个 Bundle 共用一个项目级构建预设，微信压缩类型为 `subpackage`。在早期导入时，旧格式目录元数据缺少平台字段，一度出现 `TypeError: Cannot read properties of undefined (reading 'android')`。已换成 3.8.8 导入器生成的 1.2.0 元数据并用最终配置重新构建两端。

### 引擎裁剪

保留的功能为 2D 渲染（含 Sprite、Label）、UI、RichText、Mask、Graphics、Tween、Animation、Audio 与 2D 粒子。保留运行必需的 base、custom-pipeline，以及 WebGL / WebGL2 图形后端。最终 includeModules 共 13 项。

关闭的配置项按功能列出如下。

| 类别 | 关闭项 |
| --- | --- |
| 3D、渲染与调试 | 3d、meshopt、particle、terrain、light-probe、primitive、gfx-webgpu、occlusion-query、geometry-renderer、debug-renderer、profiler、custom-pipeline-post-process、legacy-pipeline |
| 物理与相交检测 | physics、physics-ammo、physics-cannon、physics-physx、physics-builtin、physics-2d、physics-2d-box2d、physics-2d-box2d-wasm、physics-2d-builtin、physics-2d-box2d-jsb、intersection-2d |
| 骨骼与扩展动画 | skeletal-animation、spine、spine-3.8、spine-4.2、dragon-bones、marionette、procedural-animation |
| 其他可选项 | sorting-2d、ui-skew、affine-transform、video、webview、websocket、websocket-server、tiled-map、vendor-google、xr |

没有因裁剪产生报错而重新开启的功能模块。

## 构建、运行及包体

在工作区根目录运行以下命令。两个构建的退出码均为 36，这是 Creator 的成功码。[Creator 3.8 命令行构建文档](https://docs.cocos.com/creator/3.8/manual/zh/editor/publish/publish-in-command-line.html)

```powershell
$creator = 'C:/ProgramData/cocos/editors/Creator/3.8.8/CocosCreator.exe'
$root = (Get-Location).Path
& $creator --project $root --build "configPath=$root/settings/web-mobile.json"
& $creator --project $root --build "configPath=$root/settings/wechatgame.json"
python -m http.server 7456 --bind 127.0.0.1 --directory build/web-mobile
```

按 `build/wechatgame/game.json` 中的四个 subpackages.root 归集实际文件长度，剩余文件全部计入主包，包括 project.config.json。计量为磁盘文件内容字节数。默认 AppID 为 `wx6ac3f5090a6b99c5`，deviceOrientation 为 portrait。

| 包 | 文件数 | 字节数 |
| --- | ---: | ---: |
| 主包 | 26 | 1,907,848 |
| audio | 2 | 855 |
| stage-factory | 2 | 887 |
| stage-global | 2 | 883 |
| stage-shop | 2 | 875 |
| 合计 | 34 | 1,911,348 |

| 检查 | 结果 | 证据 |
| --- | --- | --- |
| 最终编辑器资源导入 | 通过 | Asset DB 就绪，最终导入日志 0 error、0 warn。 |
| 编辑器零错误 | 未通过 | 首次导入及最终重开工程各有 2 条相同 406 错误，最终工程日志无 warn。调用栈分别来自编辑器启动遥测及 im-plugin，原文见下。 |
| web-mobile 构建 | 通过 | 退出码 36，启动场景与 main 场景映射均为 Boot。 |
| wechatgame 构建及包体 | 通过 | 退出码 36，竖屏、四个分包目录及字节数经实测。 |
| Web 启动取证 | 通过 | Playwright MCP + Chrome Headless Shell，360×640、DPR 2，BOOT_OK，0 错误、4 条 WebGL ReadPixels 性能警告。720×1280 的 01_boot.png 中，标题“卖烧饼成为世界首富”居中，字形包围盒中心为 (360, 640)。 |
| 桌面 Chrome 复核 | 有差异 | 相同构建、服务器和视口也得到 BOOT_OK。Chrome 额外请求 favicon.ico，控制台 1 错误、0 警告。 |
| 微信开发者工具模拟器 | NOT_RUN | 已调用 CLI，IDE 服务连通，准备项目时因默认 AppID 返回 code 10。未进入编译运行，未生成 02_wechat_devtools.png。 |
| 制作人视觉、手感及真机 | NOT_RUN（待用户） | 当前只验证占位标题与工程启动。 |

编辑器错误原文，每次打开工程出现两条。

```text
getData: sud status check failed: Error: 406: Session Does Not Exist Or Has Expired.
```

桌面 Chrome 错误与 Headless Shell 警告原文如下。后者出现四次，末次追加 `(this message will no longer repeat)`。

```text
[ERROR] Failed to load resource: the server responded with a status of 404 (File not found) @ http://127.0.0.1:7456/favicon.ico:0
GL Driver Message (OpenGL, Performance, GL_CLOSE_PATH_NV, High): GPU stall due to ReadPixels
```

微信工具复现命令与错误原文如下。CLI 进程返回 0，但输出明确为打开失败。

```powershell
& 'C:/Program Files (x86)/Tencent/微信web开发者工具/cli.bat' open --project (Resolve-Path build/wechatgame).Path
```

```text
Error: 错误 Error: 不存在此 AppID 请检查后重新输入 (code 10)
```

本地证据目录为 `C:/work/evidence/cocos-scaffold-20261118-144824/`。回传报告与截图至 `/tmp/cocos-scaffold_20261118-1501/`。截图 SHA256 为 `2cda8c7b849b574d12e13ee37f4539e6228cf241b62c8381e98501f220cf89cb`。

## MCP 工具盘点

以下为会话暴露的工具名。列表每行的前缀与操作名拼接为完整调用名。列出表示可发现，实际连通性仅核验了本任务所用工具。

- 浏览器与桌面入口 `mcp__cua_repl.js`、`mcp__cua_repl.js_reset`。现有 Playwright 安装可用 `node <playwright>/cli.js mcp --config <配置文件>` 独立启动。在本次连接中服务器返回的工具为 `browser_close`、`browser_resize`、`browser_console_messages`、`browser_handle_dialog`、`browser_evaluate`、`browser_file_upload`、`browser_drop`、`browser_find`、`browser_fill_form`、`browser_press_key`、`browser_type`、`browser_navigate`、`browser_navigate_back`、`browser_network_requests`、`browser_network_request`、`browser_run_code_unsafe`、`browser_take_screenshot`、`browser_snapshot`、`browser_click`、`browser_drag`、`browser_hover`、`browser_select_option`、`browser_tabs`、`browser_wait_for`。
- 宿主另提供 `web__run`、`image_gen__imagegen`，以及 MCP 资源枚举和读取入口。Cocos 构建使用本机 Creator CLI。

<details>
<summary>其他会话 MCP 工具完整列表</summary>

- `mcp__chatcut_desktop__`  ·  `analyze_multicam_sync`、`apply_script`、`ask_followup_questions`、`browse_assets`、`browse_library`、`clean_script`、`create_project`、`delete_project`、`detect_beats`、`detect_people`、`detect_scene_cuts`、`dropbox_import_file`、`dropbox_list_files`、`duplicate_project`、`edit_asset`、`edit_captions`、`edit_clip_links`、`edit_item`、`edit_project`、`edit_track`、`end_voice_call`、`estimate_generation`、`export`、`find_transcript`、`get_active_project`、`import_url`、`inspect_app`、`inspect_asset`、`inspect_item`、`isolate_voice`、`list_connectors`、`list_projects`、`manage_character`、`manage_connectors`、`manage_custom_voice`、`manage_design_style`、`manage_markers`、`manage_media_pool`、`manage_memory`、`manage_product`、`manage_skill`、`manage_template`、`manage_timelines`、`manage_transcript`、`manage_voice`、`preview_timeline`、`pull_asset`、`push_asset`、`read_billing`、`read_captions`、`read_diagnostic_evidence`、`read_project`、`read_script`、`record_screen`、`report_user_friction`、`restore_project`、`search_fonts`、`search_stock_media`、`select_matte_object`、`smooth_audio`、`split_item`、`submit_avatar_video`、`submit_generation_batch`、`submit_image`、`submit_lipsync`、`submit_music`、`submit_sound`、`submit_video`、`submit_video_remake`、`submit_voice`、`target_project`、`track_progress`、`trigger_transcript`、`upload_project_diagnostics`、`validate_project`、`video_translation`、`web_browser`、`x_delete_post`、`x_get_statistics`、`x_publish`
- `mcp__codex_apps__chatgpt_space_`  ·  `attach_automation_to_page`、`create_page`、`create_page_visualization`、`create_presentation`、`create_space`、`edit_page`、`edit_page_metadata`、`execute_artifact_code`、`find_pages`、`get_artifact_execution_status`、`get_page_sharing`、`get_presentation_import_status`、`get_sharing_availability`、`get_space`、`get_space_sharing`、`inspect_artifact`、`inspect_page_reference`、`list_page_automations`、`list_page_comments`、`list_pages`、`list_spaces`、`manage_page_comment`、`move_page`、`patch_page`、`progress_update`、`read_page`、`read_page_changes`、`read_page_reference`、`read_page_transcript`、`reply_page_comment`、`search_page_file_references`、`search_sharing_recipients`、`search_templates`、`trash_page`、`trash_space`、`update_page_sharing`、`update_space_sharing`、`upload_artifact_images`、`write_page_reference`
- `mcp__codex_apps__codex_document_control_`  ·  `execute_document_command`、`get_document_tool_schemas`、`list_document_sessions`
- `mcp__codex_apps__github_`  ·  `add_comment_to_issue`、`add_issue_assignees`、`add_issue_labels`、`add_reaction_to_issue_comment`、`add_reaction_to_pr`、`add_reaction_to_pr_review_comment`、`add_review_to_pr`、`compare_commits`、`convert_pull_request_to_draft`、`create_blob`、`create_branch`、`create_commit`、`create_file`、`create_issue`、`create_pull_request`、`create_tree`、`delete_file`、`dismiss_pull_request_review`、`download_user_content`、`download_workflow_artifact`、`enable_auto_merge`、`fetch`、`fetch_blob`、`fetch_commit`、`fetch_commit_workflow_runs`、`fetch_file`、`fetch_issue`、`fetch_issue_comments`、`fetch_pr`、`fetch_pr_comments`、`fetch_pr_file_patch`、`fetch_pr_patch`、`fetch_workflow_job_logs`、`fetch_workflow_job_steps`、`fetch_workflow_run_artifacts`、`fetch_workflow_run_jobs`、`get_commit_combined_status`、`get_issue_comment_reactions`、`get_pr_diff`、`get_pr_info`、`get_pr_reactions`、`get_pr_review_comment_reactions`、`get_profile`、`get_repo`、`get_repo_collaborator_permission`、`get_user_login`、`get_users_recent_prs_in_repo`、`label_pr`、`list_installations`、`list_installed_accounts`、`list_pr_changed_filenames`、`list_pull_request_review_threads`、`list_pull_request_reviews`、`list_recent_issues`、`list_repositories`、`list_repositories_by_affiliation`、`list_repositories_by_installation`、`list_user_org_memberships`、`list_user_orgs`、`lock_issue_conversation`、`mark_pull_request_ready_for_review`、`merge_pull_request`、`remove_issue_assignees`、`remove_issue_label`、`remove_pull_request_reviewers`、`remove_reaction_from_issue_comment`、`remove_reaction_from_pr`、`remove_reaction_from_pr_review_comment`、`reply_to_review_comment`、`request_pull_request_reviewers`、`rerun_failed_workflow_run_jobs`、`rerun_workflow_job`、`resolve_review_thread`、`search`、`search_branches`、`search_commits`、`search_installed_repositories_streaming`、`search_installed_repositories_v2`、`search_issues`、`search_prs`、`search_repositories`、`unlock_issue_conversation`、`unresolve_review_thread`、`update_file`、`update_issue`、`update_issue_comment`、`update_pull_request`、`update_ref`、`update_review_comment`
- `mcp__codex_apps__`  ·  `hotline_get_local_hotline`
- `mcp__codex_apps__notion_`  ·  `fetch`、`notion_calendar_cancel_events`、`notion_calendar_create_events`、`notion_calendar_list_calendar_resources`、`notion_calendar_list_calendars`、`notion_calendar_list_contacts`、`notion_calendar_list_coworkers_events`、`notion_calendar_list_events`、`notion_calendar_update_events`、`notion_complete_mcp_setup`、`notion_convert_page_to_skill`、`notion_convert_to_meetings_database`、`notion_create_attachment`、`notion_create_comment`、`notion_create_database`、`notion_create_file_upload`、`notion_create_folder`、`notion_create_meeting_note`、`notion_create_pages`、`notion_create_suggested_edit`、`notion_create_view`、`notion_delete_comment`、`notion_delete_databases`、`notion_delete_pages`、`notion_download_attachment`、`notion_download_skill`、`notion_duplicate_page`、`notion_get_async_task`、`notion_get_comments`、`notion_get_enabled_skills`、`notion_get_file_download_urls`、`notion_get_groups`、`notion_get_self`、`notion_get_session_status`、`notion_get_setup_guide`、`notion_get_sidebar_tabs`、`notion_get_suggested_edit`、`notion_get_teams`、`notion_get_tool_access`、`notion_get_users`、`notion_get_version_changes`、`notion_link_meeting_note_to_calendar_event`、`notion_list_favorite_pages`、`notion_list_page_backlinks`、`notion_list_private_pages`、`notion_list_recent_pages`、`notion_list_session_events`、`notion_list_shared_pages`、`notion_memory_search`、`notion_move_pages`、`notion_page_panel`、`notion_page_view`、`notion_query_meeting_notes`、`notion_query_sessions`、`notion_read_session_event`、`notion_resolve_suggested_edit`、`notion_restore_pages`、`notion_restore_version`、`notion_search_agents`、`notion_search_sessions`、`notion_send_message_to_session`、`notion_set_comment_reaction`、`notion_set_discussion_resolved`、`notion_spawn_session`、`notion_stop_session`、`notion_update_comment`、`notion_update_data_source`、`notion_update_folder`、`notion_update_page`、`notion_update_page_favorites`、`notion_update_sidebar_tabs`、`notion_update_skill_settings`、`notion_update_view`、`notion_upload_skill`、`notion_view_version`、`notion_wait_session`、`query_data_sources`、`query_multiple_data_sources`、`search`
- `mcp__codex_apps__pets_`  ·  `adopt`、`create_pet`、`delete_pet`、`get_pet_download_link`、`list_pets`、`prepare_pet_upload`、`select_pet`、`share_pet`、`unshare_pet`、`update_pet`、`validate_pet_spritesheet`
- `mcp__codex_apps__plugin_management_`  ·  `get_app_permissions`、`get_plugin_dependencies`、`search_plugins`、`suggest_plugins`、`uninstall_app`、`update_app_permissions`
- `mcp__codex_apps__remote_desktop_commander_`  ·  `create_directory`、`edit_block`、`force_terminate`、`get_config`、`get_file_info`、`get_more_search_results`、`get_recent_tool_calls`、`get_tool_result`、`get_usage_stats`、`interact_with_process`、`kill_process`、`list_devices`、`list_directory`、`list_processes`、`list_remote_tool_calls`、`list_searches`、`list_sessions`、`move_file`、`read_file`、`read_multiple_files`、`read_process_output`、`review_device_call`、`set_config_value`、`shutdown`、`start_process`、`start_search`、`stop_search`、`who_am_i`、`write_file`、`write_pdf`
- `mcp__codex_apps__replit_`  ·  `ask_question`、`create_app_from_prompt`、`get_publish_status`、`list_apps`、`publish_app`、`resolve_app_by_name`、`search_apps`、`update_app_using_prompt`
- `mcp__codex_apps__safety_settings_`  ·  `get_family_info`、`get_parental_controls`、`get_trusted_contact`、`prepare_parental_control_update`、`update_parental_control`
- `mcp__codex_apps__search_service_`  ·  `web_run`
- `mcp__codex_apps__sites_`  ·  `add_custom_domain`、`change_site_slug`、`create_schedule`、`create_site`、`create_source_repository_write_credential`、`deploy_private_site_version`、`deploy_site_version`、`generate_siwc_bypass_token`、`get_deployment_status`、`get_environment_variables`、`get_site`、`get_site_version`、`get_site_worker_logs`、`list_custom_domains`、`list_site_versions`、`list_sites`、`read_database_overview`、`read_database_table_rows`、`refresh_custom_domain_status`、`remove_custom_domain`、`save_site_version`、`save_version_and_deploy_private`、`update_environment_variables`、`update_site_access`、`update_site_metadata`
- `mcp__codex_worktrees__`  ·  `create_worktree`、`get_worktree_creation_status`、`list_worktrees`
- `mcp__godot__`  ·  `add_node`、`create_scene`、`export_mesh_library`、`get_debug_output`、`get_godot_version`、`get_project_info`、`get_uid`、`launch_editor`、`list_projects`、`load_sprite`、`run_project`、`save_scene`、`stop_project`、`update_project_uids`
- `mcp__hyper3d__`  ·  `rodin_create_uploads`、`rodin_generate`、`rodin_generate_agentic`、`rodin_generate_bang`、`rodin_generate_polygen`、`rodin_generate_rigging`、`rodin_get_result`、`rodin_get_status`、`rodin_list_animation_catalog`、`rodin_list_animation_presets`、`rodin_list_uploads`、`rodin_wait`
- `mcp__node_repl__`  ·  `js`、`js_add_node_module_dir`、`js_reset`
- `mcp__pinoc__`  ·  `expand_environment`、`generate_character`、`generate_environment`、`generate_motion`、`generate_motion_from_video`、`get_asset`、`get_assets`、`get_credit_balance`、`list_motion_library`、`list_my_characters`、`list_my_environments`、`list_my_motions`、`prepare_upload`、`search_library`、`suggest_environment_views`、`take_library_motion`、`take_library_motions`、`wait_for_tasks`

</details>
