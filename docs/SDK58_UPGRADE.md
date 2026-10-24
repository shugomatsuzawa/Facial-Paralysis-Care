# Expo SDK 58アップグレード記録

実施日：2026-10-25（日本時間）

## 更新内容

[Expo公式のexpo-upgradeスキル](https://github.com/expo/skills/blob/main/plugins/expo/skills/expo-upgrade/SKILL.md)とSDK 55〜58の変更履歴を参照し、SDK 54 → 57.0.31 → 58.0.19の順に更新した。公式スキルの指示に従い、Hermes V1の既知の問題があるSDK 56を経由していない。

| 対象 | 更新前 | 更新後のロックバージョン |
| --- | --- | --- |
| Expo | 54.0.10 | 58.0.19 |
| React | 19.1.0 | 19.3.0 |
| React Native | 0.81.4 | 0.88.0 |
| React Navigation native | 7.1.26 | 7.5.1 |
| React Navigation native-stack | 7.9.0 | 7.21.0 |
| React Native Paper | 5.14.5 | 5.15.3 |
| react-native-calendars | 1.1313.0 | 1.1314.0 |
| react-native-gesture-handler | 2.28.0 | 3.3.0 |
| react-native-reanimated | 4.1.0 | 4.7.1 |
| react-native-worklets | 0.5.1 | 0.13.0 |
| react-native-safe-area-context | 5.6.1 | 5.10.1 |
| react-native-screens | 4.16.0 | 4.30.0 |
| react-native-svg | 15.12.1 | 15.16.0 |
| react-native-webview | 13.15.0 | 14.0.1 |
| @babel/core | 7.28.4 | 7.29.7 |
| このMacのnpm | 11.20.0 | 12.2.1 |

ExpoモジュールはすべてSDK 58の互換バージョンに更新した。ReactなどExpoがバージョンを指定するパッケージは、最新版への無条件の追従を避け、`expo install --fix` の推奨に揃えた。BabelもExpoの変換パイプラインが使用する7系を維持した。

`@react-native-community/masked-view` はアプリと残る直接依存で使用していないため削除した。`babel.config.js` は標準presetの指定だけだったため削除し、Expoの標準設定を使用する。`babel-preset-expo` の直接依存も削除した。Metro設定には `db` 拡張子の追加があるため維持した。

Paper 5.15.3が対応する `@react-native-vector-icons/material-design-icons` 14.0.0と、動的フォント読み込みに必要な `expo-font` を直接依存に追加した。Expoからの暗黙のアイコン依存には依存しない。

## コード・設定の対応

- 全画面のReact Native標準 `SafeAreaView` を移行。ルートに `SafeAreaProvider` を設置し、診断・練習画面は左右と下端、ヘッダー非表示の達成画面は上端も保護する。スクロール画面は共通の `ScreenScrollView` で画面端を保護し、各セクションで余白を重ねない。
- Androidの `NavigationBar.setBackgroundColorAsync` はSDK 58に存在しないため、`<NavigationBar style="auto" />` に変更した。edge-to-edgeの背景は画面が描画する。
- JSON入出力を `expo-file-system/legacy` から `File`・`Paths` へ移行した。SDK 58では `File.write` が非同期なので、書き込み完了後に共有する。DB名、テーブル、JSONの配列形式・フィールド、重複の判定は維持した。
- インポートはDocumentPickerのキャッシュコピーを読み込み、キャッシュ配下だけをfinallyで削除する。ファイル選択・読み込みの失敗もダイアログで扱う。
- ホームのレンダー中のAppearance購読を廃止し、外観・画面サイズの変更をeffectで扱う。タイマーを解除し、カレンダー幅から左右のセーフエリアを引く。
- React Compilerを有効化した。診断02〜10の回答追加では、受け取った `route.params` をコピーする。
- 廃止された `ios.splash` などの設定を `expo-splash-screen` のconfig pluginへ移行した。空だった `languages/ja.json` を有効なJSONにした。
- カメラ用途の説明を日本語にし、使用しないマイク権限を無効にした。外部リンクのエラー分岐で必要な `Alert` のimportも補った。
- `package.json` のエントリーを `index.js` に明示し、Node.jsの対応範囲を指定した。ロックファイルのルートバージョンもアプリの1.2.0と一致している。

## overridesの整理

`react-native-calendars` 1.1314.0には旧 `react-native-safe-area-context` の固定依存がなく、SDK 58の5.10.1を1つだけ使用できるため、既存のoverrideを削除した。古いReanimatedのExpoチェック除外も削除した。新しいoverrideは追加していない。

## 検証結果

検証環境：Node.js 26.12.1、npm 12.2.1、Xcode 27.2（Build 27B48）。

| 検証 | 結果 |
| --- | --- |
| SDK 57での `expo install --check` | 合格 |
| SDK 58での `npm ci` | 合格。ロックファイルから再インストールできる |
| SDK 58での `expo install --fix` | 推奨バージョンとの整合を確認 |
| `npm ls --depth=0` | 必要な直接依存を解決できる |
| iOS・Androidの `expo export --clear` | 両方の本番Hermesバンドルを生成できる |
| `expo prebuild --clean --no-install` | 両OSのネイティブプロジェクトを生成できる |
| iOS生成結果 | SceneDelegate・UIApplicationSceneManifestを確認。deployment targetは16.4 |
| カメラ権限の生成結果 | 日本語のiOS用途説明とAndroid CAMERA権限を確認。マイク権限なし |
| アプリの37個のJSファイル | 構文解析が通る。使用する6種類のアイコンが移行先のglyph mapに存在する |
| 診断画面のモック検証 | 10画面×3段階の30通りで次画面と引数が一致。元の引数を変更しない |
| バックアップのモック検証 | 既存JSONの入出力・重複取り込み・書き込み後の共有・キャッシュ削除・不正JSON・選択キャンセル／失敗を確認。SQLiteは実行、Expo APIとUIはモック |
| `git diff --check` | 合格 |
| `expo-doctor` | 20項目中19項目が合格。CocoaPods未導入のネイティブツール検査が残る |

モック検証用スクリプトは一時ディレクトリの `verify-navigation.cjs`・`verify-backup.cjs`。ネイティブ動作の検証とは区別する。

検証用のバンドルと監査結果は `/private/tmp/facial-paralysis-care-upgrade/` に出力した。元のGit管理外のiOSプロジェクトは同ディレクトリ内の `ios-sdk54/` に退避し、作業ディレクトリの `ios/`・`android/` はSDK 58で再生成した。これらのネイティブディレクトリは従来どおりGit管理外。

このMacにはCocoaPodsとJavaが見つからないため、CocoaPodsのインストール・Xcode/Gradleによるネイティブビルド・実機やシミュレーターでの操作は未検証。バンドル生成とprebuildの成功だけでは、カメラや共有シートなどのネイティブ機能の動作までは確認できない。

Webは従来から必要な `react-dom`・`react-native-web` が直接依存にないため、今回も検証対象外。`test`・`lint`・型チェックのスクリプトはなく、既存のテストスイートを実行したという意味ではない。

## 監査の残件

互換範囲の推移依存も更新し、`npm audit` の指摘は9件（critical 1件を含む）からhigh 5件へ減った。残る5件はExpo CLI配下の `node-forge` と `zod`、およびそれらを使用する3パッケージへの波及分。

- `node-forge` 1.4.0：[RSA署名検証の指摘](https://github.com/advisories/GHSA-86w9-cpqp-85rv)。確認時点でnpmの最新版も1.4.0。
- `zod` 3.25系：[大きなコレクションの検証によるメモリ枯渇の指摘](https://github.com/advisories/GHSA-mrhx-c7xc-m3w5)。Expo CLIは3系を要求し、監査が示す修正版は4.6.6以降。

監査が提示する `expo@44.0.6` への変更はSDK 58へのアップグレードと両立しない。`npm audit fix --force` やZod 4への強制overrideは行っていない。Expo CLI側の対応を追って再確認する。

## 端末で必要な確認

開発クライアントをSDK 58で再ビルドしたうえで、[CONTEXT.mdの手動確認項目](CONTEXT.md#10-検証方法と未確認事項)を実施する。特にカメラの許可・拒否・停止・再開、採点後のSQLite保存、既存JSONバックアップの入出力、ライト／ダーク変更、Androidのシステムバー付近、iOSのウィンドウリサイズを確認する。

iOSの最低対応バージョンは16.4へ上がる。iOS 27では `requireFullScreen` を指定してもリサイズを抑止できない。既存の固定高の入力領域も含め、実際のウィンドウサイズでの表示確認が必要。

## 参照した公式資料

- [SDK 55の変更履歴](https://expo.dev/changelog/sdk-55)
- [SDK 56の変更履歴](https://expo.dev/changelog/sdk-56)
- [SDK 57の変更履歴](https://expo.dev/changelog/sdk-57)
- [SDK 58の変更履歴](https://expo.dev/changelog/sdk-58)
- [SDK 58へのアップグレード案内](https://expo.dev/blog/how-to-upgrade-to-sdk-58)
