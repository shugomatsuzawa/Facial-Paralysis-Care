# 顔面神経麻痺ケア：エージェント向けコンテキスト

初回調査日：2026-10-25（日本時間）。依存関係の最終確認日：2026-12-13。

調査対象：コミット `33e672dc907afeaa495379fc78432b63c620f4a5` を基準にアプリの実装を調査し、2026-10-25のSDK 58アップグレード、診断・練習画面の共通化、ホームのカレンダーのサイズ変更対応を反映した。SDK更新内容と検証結果は [SDK 58アップグレード記録](SDK58_UPGRADE.md) を参照する。

本文はコードから確認できる実装を説明する。アプリの実機動作、外部リンクの内容、医学的な妥当性、ストアの配布状況は検証していない。コードで確認できる注意点と、追加の動作確認が必要な点は区別している。

## 1. 最初に把握すること

- Expo／React Native製の日本語アプリ。READMEでは、40点法（柳原法）を参考に、患者が自宅でリハビリの進捗を記録することを目的としている。
- 「今日のテスト」は10項目を各 `0 / 2 / 4` 点で自己評価し、結果画面の「保存」で端末内SQLiteに記録する。画像解析による自動採点は実装されていない。
- 「練習モード（記録なし）」も同じ10項目を巡回するが、採点・DB保存はしない。
- カメラは前面プレビュー。1カラムではお手本画像と切り替え、2カラムではお手本を見ながら利用できる。撮影・録画ファイルの保存処理は実装されていない。
- ホームのカレンダーには、端末のローカル日付ごとの**最高点の記録**を表示する。同日最後の記録や平均点ではない。
- JavaScript関数コンポーネントで構成される。診断・練習の各10項目は共通の `ExerciseScreen` を使い、項目の定義は `constants/exercises.js` に集約している。SQLは各画面内に直接記述され、共通のサービス層はない。
- 最初に読む順序は、[App.js](../App.js) → [HomeScreen.js](../screens/HomeScreen.js) → [exercises.js](../constants/exercises.js)・[ExerciseScreen.js](../screens/ExerciseScreen.js) → [ResultScreen.js](../screens/diagnose/ResultScreen.js) → [DataScreen.js](../screens/data/DataScreen.js)。

## 2. ファイル構成と責務

| 場所 | 責務 |
| --- | --- |
| [index.js](../index.js) | `registerRootComponent(App)` によるルート登録 |
| [App.js](../App.js) | ライト／ダークテーマ、Providerの構成、全画面のNative Stack登録、Androidナビゲーションバーの外観設定、セーフエリアのProvider |
| [screens/HomeScreen.js](../screens/HomeScreen.js) | 日本語カレンダー、日別最高点の取得、各機能への入口 |
| [screens/ExerciseScreen.js](../screens/ExerciseScreen.js) | 診断・練習の共通画面。画像・説明・進捗、カメラ操作、診断の回答追加／練習の次画面への遷移 |
| [constants/exercises.js](../constants/exercises.js) | 10項目の番号・採点キー・タイトル・画像・説明文・採点選択肢 |
| [screens/diagnose/](../screens/diagnose/) | 結果表示・保存、達成画面 |
| [screens/training/](../screens/training/) | 練習の完了画面 |
| [screens/data/DataScreen.js](../screens/data/DataScreen.js) | 記録一覧、JSON入出力、DB全削除 |
| [screens/data/DetailScreen.js](../screens/data/DetailScreen.js) | 1記録の日時・内訳・合計表示、1件削除 |
| [screens/AboutScreen.js](../screens/AboutScreen.js) | アプリの説明文・医学関連の説明文・出典、外部リンク、バージョン表示 |
| [screens/AcknowledgementsScreen.js](../screens/AcknowledgementsScreen.js) | 画面内に直接記述した第三者ライブラリの謝辞・ライセンス文 |
| [screens/WebViewScreen.js](../screens/WebViewScreen.js) | `route.params.uri` をWebViewで表示 |
| [components/ScreenScrollView.js](../components/ScreenScrollView.js) | スクロール画面のセーフエリア。既定ではiOSは左右、それ以外は左右・下端を保護し、`safeAreaEdges` で変更できる。iOSの上下端はNative StackとScrollViewの自動調整に任せ、下端の背後までコンテンツを描画する |
| [components/ScreenArrangement.ios.js](../components/ScreenArrangement.ios.js) | iOSの2カラム判定と、Expo UIのSwiftUIコンテナへのReact Nativeビューの組み込み |
| [components/DiagnoseStyle.js](../components/DiagnoseStyle.js) | `ExerciseScreen` のレイアウト |
| [components/](../components/) 内の `*Image.js` | `react-native-svg` によるイラスト。Adventureはホーム、Wildernessは説明、Perfect／YouDidItは達成、Completeは練習完了で使用 |
| [assets/images/](../assets/images/) | 10項目のお手本PNG |
| [assets/facial-paralysis-care.icon/](../assets/facial-paralysis-care.icon/) | iOSアイコンの設定・SVG素材 |
| [languages/ja.json](../languages/ja.json) | `app.json` の日本語locale参照先。内容は空オブジェクトの有効なJSON |
| [package.json](../package.json)・[package-lock.json](../package-lock.json) | npmスクリプト、依存関係と固定された解決結果 |
| [app.json](../app.json)・[eas.json](../eas.json) | Expoアプリ設定、EASビルドプロファイル |
| [metro.config.js](../metro.config.js) | Expo標準設定に `db` アセット拡張子を追加。Babel設定ファイルはなく、Expo標準のpresetを使用 |
| [LICENCE.md](../LICENCE.md) | LGPL 2.1の本文 |

`ios/`、`android/`、`node_modules/`、`.expo/` は [.gitignore](../.gitignore) の対象。ネイティブプロジェクトはGitの追跡対象に含まれていない。ローカルに生成済みのディレクトリがあるかどうかと区別する。

## 3. 技術構成と起動

下表は `package.json` の指定と `package-lock.json` の解決結果。作業環境にインストールされた全依存の一致や、最新版であることを示すものではない。

| ライブラリ | package.jsonの指定 | ロックファイルのバージョン | 用途 |
| --- | --- | --- | --- |
| Expo | `^58.1.3` | `58.1.3` | アプリ開発・ネイティブ機能 |
| React | `19.3.0` | `19.3.0` | UI |
| React Native | `0.88.2` | `0.88.2` | ネイティブUI |
| React Navigation native | `^7.5.3` | `7.5.3` | 画面遷移。Stackは `@react-navigation/native-stack` |
| React Native Paper | `^5.15.5` | `5.15.5` | Material Design 3のUI・テーマ・Dialog |
| @expo/ui | `~58.1.2` | `58.1.2` | iOSの `ArrangementView` と `RNHostView` |
| expo-camera | `~58.0.15` | `58.0.15` | 前面カメラプレビュー |
| expo-sqlite | `~58.0.19` | `58.0.19` | 端末内の記録保存 |

カレンダーは `react-native-calendars`、SVGは `react-native-svg`、アプリ内Web表示は `react-native-webview` を使用する。JSON入出力は `expo-document-picker`、`expo-file-system` の `File`・`Paths`、`expo-sharing` を使用する。Paperのアイコンは `@react-native-vector-icons/material-design-icons` と `expo-font` で読み込む。

### 開発コマンド

リポジトリルートで依存関係をロックファイルからインストールする場合：

```sh
npm ci
```

| コマンド | 定義されている処理 |
| --- | --- |
| `npm start` | `expo start --dev-client`：開発クライアント向けサーバー |
| `npm run ios` | `expo run:ios`：iOSのローカル実行 |
| `npm run android` | `expo run:android`：Androidのローカル実行 |
| `npm run web` | `expo start --web`：Web向け起動 |

`engines.node` は `^22.13.0 || ^24.3.0 || >=26.0.0`。`packageManager`、`.nvmrc`、`.node-version` はない。2026-12-13の検証環境はNode.js 26.15.0・npm 12.2.3。iOSのdeployment targetは生成結果で16.4。SDK 58への移行時の検証結果は [アップグレード記録](SDK58_UPGRADE.md) を参照する。

READMEは開発ビルドを作成してから `npm start` で起動する手順を記載している。Expo Goでの動作は未確認。Web用スクリプトはあるが、`react-dom`・`react-native-web` は直接依存に記載されておらず、Web動作も未確認。

`package.json` の `main` は `index.js` を明示している。

### アプリ・ビルド設定

- アプリ表示名は「顔面神経麻痺ケア」、slugは `facial-paralysis-care`。`app.json` のバージョンは `1.3.0`、`package.json` は `1.2.0`。
- `app.json` は縦向き固定、外観はOSに合わせて自動切り替え。iOSはタブレット対応・前面カメラのデバイス要件を設定している。`requireFullScreen` は削除されている。
- iOSのbundle identifierは `com.shugomatsuzawa`、build numberは `1.3.001`。Androidのpackageは `com.shugomatsuzawa.FacialParalysisCare`、version codeは `7`、権限に `CAMERA` を記載している。
- `AboutScreen` の表示バージョン・ビルド番号は `app.json` から取得する。
- `eas.json` のプロファイルは `development`（開発クライアント・内部配布）、`preview`（内部配布）、`production`。いずれもiOSのresource classは `m-medium`。`submit.production` は空オブジェクト。
- EASのowner・project IDは `app.json` にある。これらの設定値だけではアカウント権限、署名情報、実際の配布手順は判断できない。
- `overrides` とExpo installのチェック除外はない。SDK 58の推奨バージョンに揃えている。
- スプラッシュ画面は `expo-splash-screen` のconfig pluginで設定。カメラの用途説明を日本語にし、マイク権限は付与しない。`experiments.reactCompiler` はtrue。
- SDK 58のiOSプロジェクトはSceneDelegateを使う。iOS 27では `requireFullScreen` でリサイズを無効にできないため、画面サイズ変更時の実機確認が必要。

## 4. Providerと画面遷移

`App.js` は以下の順で全画面を包む。DB接続は `SQLiteProvider`、テーマはPaperとNavigationの両方に渡される。

```text
SafeAreaProvider
└── PaperProvider
    ├── NavigationBar(style="auto")
    └── SQLiteProvider(databaseName="FacialParalysisCare.db")
        └── NavigationContainer
            └── Native Stack（初期画面：Home）
```

診断・練習の各10ルートは `App.js` が `exercises` から登録し、タイトルも同じ定義を使う。`ExerciseScreen` は `route.name` からモードと項目を特定し、定義順で次のルートを決める。ルート名は従来の `Diagnose01`〜`Diagnose10`／`Training01`〜`Training10` を維持している。それ以外の画面名は `Stack.Screen` と各画面の `navigation.navigate` に直接記述されている。

```mermaid
flowchart TD
  Home["Home：概要・カレンダー"] --> D["Diagnose01 → … → Diagnose10"]
  D --> R["DiagnoseResult：結果"]
  R -->|保存・通常| Home
  R -->|保存・初達成条件に合致| C["DiagnoseCongratulation"]
  C -->|完了| Home
  Home --> T["Training01 → … → Training10"]
  T --> TC["TrainingComplete"]
  TC -->|完了| Home
  Home --> Data["Data：全記録"]
  Home -->|カレンダーの記録| Detail["DataDetail"]
  Data --> Detail
  Home --> About["About"]
  About --> Ack["Acknowledgements"]
  About --> Web["WebView：プライバシーポリシー"]
```

| ルート | 引数 |
| --- | --- |
| `Diagnose01` | 不要。最初の回答から `{ ansei: score }` を生成 |
| `Diagnose02`〜`Diagnose10` | それまでの採点値を持つ `route.params` |
| `DiagnoseResult` | 10項目すべての採点値 |
| `DiagnoseCongratulation` | `{ isFirst: '20' }` または `{ isFirst: '40' }`。文字列を渡し、表示側では緩い等価比較を使用 |
| `DataDetail` | `{ id }`。SQLiteの `rowid` |
| `WebView` | `{ uri }` |
| その他 | 必須引数なし |

診断01は新しい回答オブジェクトを生成し、診断02〜10は `route.params` を浅くコピーしてから回答を追加し、次画面に渡す。処理は `ExerciseScreen` に共通化している。途中の回答はDBに保存せず、結果画面の保存まで画面遷移パラメーターとして保持する。練習では採点値を渡さない。必須引数の欠落を防ぐ共通バリデーションはない。

通常の完了は `navigation.popToTop()`。達成画面はヘッダー非表示・ジェスチャー無効、練習完了画面はヘッダーの戻るボタン非表示・ジェスチャー無効に設定されている。個別記録の削除後は `goBack()`、インポート成功後は `replace('Data')`。

## 5. 採点項目と表示ルール

番号は `constants/exercises.js` の `number` と診断・練習双方のルート名に対応する。キーは画面引数、DB列、JSONのフィールドで共通している。

| 番号 | 項目 | キー／DB列 | お手本画像（assets/images配下） |
| --- | --- | --- | --- |
| 01 | 安静時非対称 | `ansei` | `01_ansei.png` |
| 02 | 額のしわ寄せ | `hitai` | `02_hitai.png` |
| 03 | 軽い閉眼 | `karui_heigan` | `03_karui-heigan.png` |
| 04 | 強い閉眼 | `tsuyoi_heigan` | `04_tsuyoi-heigan.png` |
| 05 | 片目つぶり | `katame` | `05_katame.png` |
| 06 | 鼻翼を動かす | `biyoku` | `06_biyoku.png` |
| 07 | 頬を膨らます | `hoho` | `07_hoho.png` |
| 08 | イーと歯を見せる | `eee` | `08_eee.png` |
| 09 | 口笛 | `kuchibue` | `09_kuchibue.png` |
| 10 | 口をへの字に曲げる | `henoji` | `10_henoji.png` |

- 01の選択肢は「ほぼ正常」4点、「少し非対称」2点、「かなり非対称」0点。
- 02〜10は「動く」4点、「少し動く」2点、「動かない」0点。
- 合計は10項目の単純和で通常 `0〜40` 点。`ResultScreen` は配列の `reduce`、各記録表示のSQLは列同士の加算を使用する。DBに合計列はない。
- 結果画面のProgressBarには `合計 / 40` を渡す。
- ホームのバッジは40点以上が金、20点以上40点未満が銀、それ未満がprimary色。記録のない日は空のバッジ。記録一覧の行の左端も40点以上が金、20点以上が銀になる。

### 達成画面の条件

`ResultScreen.saveData` は**保存した後**に履歴件数を数える。現在の得点が20点以上の場合、次の順で分岐する。

1. 全記録が2件以上、40点以上の記録が1件以下、今回40点以上 → `isFirst: '40'`。
2. 上記に該当せず、全記録が2件以上、20点以上の記録が1件以下、今回20点以上 → `isFirst: '20'`。
3. それ以外 → ホームへ戻る。今回20点未満の場合もホームへ戻る。

初回の記録では、20点・40点に到達しても達成画面は出ない。達成済みフラグを別保存せず、インポート・削除も含む現在の全履歴から判定する。

## 6. データモデルと読み書き

DB名は `FacialParalysisCare.db`、アプリが操作するテーブルは `health_data`。作成SQLは [ResultScreen.js](../screens/diagnose/ResultScreen.js) と [DataScreen.js](../screens/data/DataScreen.js) に重複している。

```sql
CREATE TABLE IF NOT EXISTS health_data(
  created_at INTEGER UNIQUE NOT NULL DEFAULT (strftime('%s','now')),
  ansei INTEGER,
  hitai INTEGER,
  karui_heigan INTEGER,
  tsuyoi_heigan INTEGER,
  katame INTEGER,
  biyoku INTEGER,
  hoho INTEGER,
  eee INTEGER,
  kuchibue INTEGER,
  henoji INTEGER
);
```

- `created_at` はUnix時刻の秒単位。通常の保存では省略し、DBのデフォルト値を使う。インポートではファイルの値を指定する。
- 明示的な主キー列はなく、画面上の `id` は `rowid AS id`。バックアップには `rowid` を出力せず、再取り込み後に同じ `id` になる保証はない。
- 採点列に `NOT NULL` や値域の `CHECK` 制約はない。UIの選択肢とDBが受け入れる値の範囲を区別する。
- 起動時のテーブル作成・DBバージョン管理・マイグレーション処理はない。保存またはインポートで初めて `CREATE TABLE IF NOT EXISTS` を実行する。
- ホーム・一覧・詳細は `useFocusEffect` で再取得する。ホームと一覧は取得失敗時にログを出して空配列にし、詳細はエラーダイアログも開く。

| 操作 | 実装 |
| --- | --- |
| 診断の保存 | 10項目を `INSERT`。`created_at` の衝突を無視する指定はない |
| ホームのカレンダー | `date(created_at, 'unixepoch', 'localtime')` ごとに `row_number()` を付け、合計降順の1件を選ぶ。同点時の優先順位は指定していない |
| 全記録一覧 | `created_at DESC`。表示日時はローカル時刻の月日・時分 |
| 詳細表示 | `rowid = ?` で1件取得。年月日・時分秒、各項目、合計を表示 |
| 1件削除 | `DELETE FROM health_data WHERE rowid = ?`。削除確認ダイアログはない |
| 全削除 | 確認ダイアログの後、`db.closeAsync()` → `deleteDatabaseAsync('FacialParalysisCare.db')` → ホームへ戻る |

### JSONバックアップ

エクスポートは `SELECT * FROM health_data` の結果配列をそのまま `JSON.stringify` する。各要素は `created_at` と10個の採点列を持つ。バージョン情報などのラッパー、合計、画面上の `id`、整形済み日時は含まない。取得順の `ORDER BY` はない。

処理は `new File(Paths.cache, ファイル名)` で `FacialParalysisCare_` で始まる日時付きの `.json` を参照し、非同期の `File.write` の完了を待つ → `Sharing.shareAsync`（`application/json`）→ finallyで一時ファイル削除、の順。

インポートはDocumentPickerでJSONを1件選択 → 読み込み・`JSON.parse` → テーブル作成 → `withTransactionAsync` 内で各要素を挿入、の順。`ON CONFLICT(created_at) DO NOTHING` により、同じ秒の既存レコードがあれば値を上書きせず追加を見送る。DocumentPickerは `copyToCacheDirectory: true` を指定し、`File.text()` で読み込む。成功後は一覧を置き換えて再表示する。finallyではアプリのキャッシュ配下のコピーだけを削除し、ファイル選択・読み込みの失敗もエラーダイアログで扱う。

JSONのトップレベルが配列か、項目が揃うか、各値が整数の `0 / 2 / 4` かを事前検証する処理はない。入出力形式やDBを変更する際は、既存バックアップとの互換性と、作成SQLが2か所にあることを確認する。

## 7. カメラ・テーマ・外部ページ

### iPhone Duoの2カラム表示

iOS 27.1以降で、ウィンドウの幅が高さを上回り、左右のセーフエリアを除いた幅が640ポイント以上の場合に `ScreenArrangement` を使う。横方向の分割とヒンジへの適応はExpo UIの `ArrangementView` が担当する。左右のReact Nativeコンテンツはそれぞれ `RNHostView` に載せ、ペイン内で縦スクロールできる。DuoやiPadの縦長・正方形のウィンドウ、幅の狭いウィンドウ、旧iOS、Androidでは1カラムを使う。

右ペインでは `RNHostView` と `ScrollView` の間に `flex: 1`、`collapsable={false}` の `View` を挟む。分割時の幅の端数をこの外枠で受け、React Native側でスクロール領域と中身の幅を揃えて横スクロールを防ぐ。

ホームの「今日」「全てのデータを表示」は、1カラムではカレンダーの直下に置く。2カラムでは左ペインのカレンダーとボタンを同じ `ScrollView` に入れる。高さに余裕があるときはボタンを左ペインの下端から16ポイントの位置に寄せ、収まらないときはカレンダーとボタンを一緒に縦スクロールできる。右には「今日のテスト」「練習モード（記録なし）」「はじめに」を配置する。2カラムのときだけ、右側の外枠と `List.Section` の上マージンをゼロにし、「今日のテスト」のリストとカレンダーの上端を揃える。1カラムと2カラムを切り替えると、新しい配置の実測幅でカレンダーを作り直し、閲覧中の月を引き継ぐ。診断・練習ではお手本、進捗、説明を左、カメラと採点または「次へ」を右に置く。

ホームの2カラム表示では、カレンダーの背景を下部セーフエリアの手前まで描き、左ペインの外枠の右上と右下を右側のリストと同じ半径10ポイントで丸める。

診断・練習の2カラムでは、画面下部に標準サイズの採点ボタン3つ分（下余白込みで最低150ポイント）の高さを確保する。下段の上端から、左に進捗と説明、右に採点ボタンまたは練習の「次へ」を配置する。上段のお手本とカメラは残りの高さに合わせて伸縮する。表示領域が狭い場合や文字が大きい場合は、上段を最低180ポイントに保ち、収まらない内容は各ペインで縦スクロールできる。

### カメラ

診断・練習は `ExerciseScreen` のカメラ処理を共有する。`useCameraPermissions` で権限を確認し、フォーカス中の画面だけに前面の `CameraView` をマウントする。

- 1カラムではカメラボタンで権限を要求し、お手本とプレビューを切り替える。各項目での選択を `isCameraOpen` に保持し、2カラムから戻ったときもその選択を使う。
- 2カラムでは画面を開いたときや1カラムから切り替えたときに、右ペインで自動的にプレビューを開始する。権限が未決定の場合に許可を求める。開閉ボタンは1カラムだけに表示する。
- 拒否された場合はプレビュー領域に「カメラへのアクセスを許可してください」と表示する。カメラを開かなくても採点・次画面への移動は可能。
- プレビューのタップで `isPaused` を反転し、`CameraView` の `active={!isPaused}` に渡す。各OSでの停止・再開の見え方は今回未確認。
- 次画面への移動前に `isCameraOpen` をfalseにする。
- [DiagnoseStyle.js](../components/DiagnoseStyle.js) の1カラムの入力領域は高さ320で固定。レイアウト変更時は診断・練習双方への影響がある。

### App Store用のスクリーンショット

開発ビルドで `EXPO_PUBLIC_SCREENSHOT_MODE=1 npm start` を実行し、診断または練習を開く。1カラムではカメラボタンを押すと、2カラムでは自動的に、権限要求を省いてカメラ枠に `assets/images/screenshot-camera-preview.jpg` を表示する。1カラム・2カラムとも同じ画像を使い、枠を埋めるように中央で切り抜く。通常のカメラ表示に戻すには `npm start` で起動し直す。スクショモードは開発ビルドでのみ有効。

### テーマとカレンダー

`App.js` でPaperの `MD3LightTheme`／`MD3DarkTheme` とReact Navigationのテーマを `adaptNavigationTheme` で組み合わせ、独自パレットを上書きする。

画面は `theme.colors.primary` などの通常の色と、独自の `theme.colors.dynamic.*` の両方を使う。iOSのdynamic色は `DynamicColorIOS`、それ以外は現在の外観に対応した色の集合。金・銀のバッジ色も独自定義されている。

ホームはカレンダーの日本語localeを登録し、横スクロール・月単位ページング・未来日を `maxDate` で制限する。カレンダーの操作領域を左右の `SafeAreaView` の内側に置き、その領域の `onLayout` で実測した幅を `calendarWidth` に渡す。幅未測定の初回だけ高さ400のローディング表示を使う。

`react-native-calendars` 1.1314.0の `CalendarList` は `getItemLayout` に初回の幅を保持するため、実測幅が変わった場合はkeyを更新して再マウントする。`onMonthChange` で閲覧中の月を保持し、新しい幅と再開する月を同じstate更新で確定する。通常の月移動では `current` を変えず、再マウント時だけ閲覧月を初期値にする。変更前のインスタンスから遅れて届いた月通知は世代番号で除外する。同じ幅・一時的な幅0・高さだけの変更では再マウントしない。100msの一時非表示・タイマー処理は廃止した。

再マウント時には過去・未来のスクロール範囲を補正し、今月を中心とした前後50か月の範囲を維持する。「今日」はrefの `scrollToMonth` で戻り、再マウントしない。ホームが他画面の背面になってもカレンダーをマウントしたままにする。iOS以外の外観変更ではライブラリ内部のスタイルを更新するため再マウントするが、閲覧月は引き継ぐ。iOSは従来どおり `DynamicColorIOS` で色を更新する。

ホームの `ScreenScrollView` はiOSでは外側のセーフエリアパディングを付けず、それ以外では下端だけを保護する。`contentInsetAdjustmentBehavior="scrollableAxes"` で縦方向の自動調整を使う。カレンダー背景は内側にパディングを持つ `SafeAreaView` 全体に描き、左右のセーフエリアまで同じsurface色を伸ばす。日付・矢印・ボタンはその内側に配置する。下のカード群も別の `SafeAreaView` で左右を保護する。他画面の `ScreenScrollView` の既定値はiOSが左右、それ以外が左右・下端。[Appleの背景とセーフエリアの説明](https://developer.apple.com/jp/videos/play/tech-talks/111461/?time=427)に従った構成だが、Duoの垂直バー背面への表示結果はネイティブUIでの確認が必要。

2026-10-26に、iOSで `ScreenScrollView` の外側の下端パディングを外した。外側で下端を保護するとスクロール領域自体が短くなり、下部セーフエリアが背景色だけの帯になるため。下端の余白はScrollViewの自動inset調整に任せ、コンテンツがホームインジケーターの背後まで流れる構成に変更した。実機での見た目は未確認。

### 外部ページ

`AboutScreen` と `AcknowledgementsScreen` の外部リンクは `expo-linking` の `canOpenURL`／`openURL` を使用する。プライバシーポリシーは `WebView` ルートにURIを渡してアプリ内で表示する。記録データを独自APIへ送信する処理やクラウド同期処理は、調査対象のアプリコードにはない。

## 8. 変更内容から探す場所

| 変更したい内容 | 確認する場所・関連箇所 |
| --- | --- |
| 採点項目・順序・得点 | `constants/exercises.js`、`ExerciseScreen`、`App.js` の画面登録、結果の `paramsArray`・内訳、DB作成SQL2か所、ホーム・一覧・詳細・達成判定の合計式、JSON入出力、説明画面。項目定義はDBや集計式を自動変更しない |
| お手本や誘導文 | `assets/images/`、`constants/exercises.js`。両モードが同じ定義を使う |
| カメラの許可・停止・切り替え | `ExerciseScreen`。表示サイズは `DiagnoseStyle.js` |
| テスト／練習のレイアウト | `DiagnoseStyle.js`、`ExerciseScreen` のJSX |
| カレンダー表示・日別集計 | `HomeScreen` のSQL、`dayComponent`、locale設定、再マウント処理 |
| DB・バックアップ | `App.js` のProvider、`ResultScreen`、データ画面2つ、`HomeScreen` のSQL |
| 20点／40点の達成表示 | `ResultScreen.saveData`、`CongratulationScreen`、`PerfectImage`／`YouDidItImage` |
| 色・ダークモード | `App.js` の通常色・dynamic色、各画面の参照先、カレンダーの再描画 |
| 説明文・出典・外部リンク | `AboutScreen`、`AcknowledgementsScreen`、`WebViewScreen` |
| バージョン・アイコン・配布設定 | `package.json`、`package-lock.json`、`app.json`、`eas.json`、`assets/` |

## 9. コードで確認できる注意点

以下は調査時点の実装であり、このドキュメント作成では修正していない。動作上の影響を再現確認したものではない。

| 確認できる事実 | 次の作業で確認すること |
| --- | --- |
| 新規DBのテーブル作成は保存／インポート時のみ | 初回起動でホーム・一覧の取得失敗が空表示として扱われること |
| 保存時刻は秒単位のUNIQUE値で、保存ボタンに処理中の無効化がない | 連続保存時の制約エラーと、その後の操作 |
| 全削除はProviderから取得したDBを閉じるが、Providerの再マウント・再接続処理はない | 全削除直後にテスト保存・一覧表示・インポートを再利用できるか |
| インポートには値の事前検証がない | 不正データの扱い。ファイル操作失敗とキャッシュ削除の範囲はSDK 58更新時に修正済み |
| ホームは `theme.colors.dynamic.onBadgeGold`／`onBadgeSilver` を参照するが、iOSでは対応色が `theme.colors` 直下だけに定義されている | iOSの金・銀バッジの文字色 |

## 10. 検証方法と未確認事項

調査時点で `test`・`lint`・型チェックのnpmスクリプトはない。追跡対象にはテストファイル、ESLint／Prettier／TypeScriptの設定、`.github` のCI設定もない。既存の自動検証がある前提で作業を進めない。

2026-10-25のSDK 58への更新では、`npm ci`、依存関係検査、iOS・Androidの本番バンドル、両OSのprebuildを検証した。当時はCocoaPods未導入のため、Expo Doctorで1項目が未通過だった。実機・シミュレーターの起動、ネイティブビルド、カメラの動作、端末でのバックアップの往復は未実施。詳細は [アップグレード記録](SDK58_UPGRADE.md) を参照する。

2026-10-25の診断・練習画面の共通化では、変更前の20画面と共通画面の表示内容、診断30通り・練習10通りの遷移、全ルートの登録名・順序・タイトル・オプションが一致することをモックで確認した。診断10項目の回答の受け渡し（合計0・20・40点）、回答の変更、既存引数を変更しないこと、カメラの許可・拒否・開閉・停止・再開・次画面移動前の閉鎖もモックで確認した。iOS・Androidの本番Hermesバンドル生成と `git diff --check` は成功した。検証スクリプトと生成物は `/private/tmp/facial-paralysis-care-screen-refactor/` に置いた。端末上の表示・カメラ操作やSQLite保存の実動作は未検証。

2026-10-25のカレンダー変更では、React／ネイティブUIをモック化し、インストール済み `CalendarList` の実装と組み合わせて、連続リサイズ後の閲覧月・幅・スクロール位置計算、変更前のインスタンスの通知の除外、スクロール可能範囲の維持、最古月からの再作成後の「今日」ボタン、iOS／Androidのテーマ変更、セーフエリアの構成を確認した。React Compilerを有効にしたiOS・Androidの本番Hermesバンドル生成と `git diff --check` も成功した。検証用スクリプトとバンドルは `/private/tmp/facial-paralysis-care-calendar/` に置いた。iPhone Duoシミュレーター向けのネイティブビルドはCocoaPodsの依存が未同期のため失敗し、端末上の連続リサイズ・背景の表示は未検証。`pod` コマンドもこの環境では見つからず、CocoaPodsの準備・依存の同期が必要。

2026-11-03の2カラム対応では、iOS・Androidの本番Hermesバンドル生成と依存関係の検査に成功した。モックでOSと有効幅の分岐、ホームの左右配置と閲覧月の引き継ぎ、診断の左右配置・カメラ状態・採点遷移を確認した。iPhone Duo（iOS 27.2）向けのReleaseビルドと起動に成功し、開いた状態でホームと診断の2カラム表示、診断画面を開いたまま閉じたときの1カラム表示と開き直したときの復帰、採点ボタンから次の項目への遷移を確認した。実機のカメラ映像は未検証。

2026-12-13の依存関係更新では、Expo 58.1.3の推奨バージョンに合わせ、直接依存20件とその間接依存を更新した。`npm ci`、`npm ls --all`、`npx expo install --check`、Expo Doctor（20項目）、iOS・Androidの本番Hermesバンドル生成とprebuild、iOSのCocoaPods同期とシミュレーター向けReleaseビルド（arm64・署名なし）に成功した。Androidのネイティブビルド、実機・シミュレーターでの起動は今回未検証。UI・カメラ・ファイル操作をモック化して1カラム・2カラムの診断・練習の遷移とカメラの開閉・一時停止を確認し、Node.jsのインメモリSQLiteで採点結果の保存、JSONの往復、重複取り込みの防止を確認した。

同日の `npm audit` の指摘は13件から中程度6件に減った。残件は `@expo/fingerprint` 経由の `minimatch` と `react-native-svg`・`css-select` 経由の `css-what` に由来する。親パッケージの要求範囲に修正版がなく、強制的なバージョン変更は行っていない。

2026-12-13のカメラ自動起動対応では、Duoシミュレーターで1カラムのカメラボタン、展開後と次の診断項目でのプレビューの自動表示、タップでの一時停止・再開の案内の切り替えを確認した。権限の未決定・許可・拒否、背面のプレビュー解除、診断・練習各10項目とスクショモードはモックで検証した。実機での映像は未確認。

2026-12-13の横スクロール修正では、横向きに開いたDuoシミュレーター（iOS 27.2）のホームと診断で右ペインのスクロール領域と中身の幅がともに約433.67ポイントになることを確認した。診断ではUIKitのスクロール可否も横方向は無効、縦方向は有効だった。

機能を変更した場合は、変更範囲に応じて以下を手動確認する。

1. 初回起動・データなしの表示。診断を途中で戻り、回答し直して、結果の内訳と合計が一致すること。
2. `0 / 2 / 4` の採点、保存後のホーム・一覧・詳細。同日複数件ではカレンダーが最高点の記録を開くこと。
3. カメラの許可・拒否、開閉、停止・再開、表示中の画面移動。iOS／Androidで変更対象を確認する。
4. 練習10項目の完走と、記録が増えないこと。
5. 初回記録と2件目以降を分けて、20点・40点初達成の条件を確認する。
6. エクスポート→インポートで日時と10項目が維持され、同じファイルを再度取り込んでも重複追加されないこと。不正なJSONの扱いも確認する。
7. 個別削除・全削除・全削除後の再保存／再インポート。データの削除確認は検証用データで行う。
8. Duoを開閉・回転し、iPadの縦持ち・横持ちやSplit Viewでも確認する。2カラムの左右の内容とヒンジや縦バーとの位置関係、1カラムへの復帰、閲覧月、カメラの開閉・停止状態、採点の途中経過を確認する。
9. 文字サイズを最小にして2カラムで起動し、「今日」「全てのデータを表示」が読めることを確認する。高さが足りない場合は左ペインを縦スクロールして両ボタンを操作できることを確認する。
10. ライト／ダークの切り替え、過去の月を表示した状態での連続した幅変更・高さだけの変更・他画面からの復帰・「今日」ボタン。Duoの開閉や左右の垂直バーに対し、カレンダー背景は端まで届き、日付・矢印・ボタン・下のカード群はセーフエリア内に収まること。外部リンク・プライバシーポリシーの表示。

医療説明文の内容、医学的根拠の更新、ストア公開・EAS署名などはソースの記載だけでは確認できない。そうした変更が必要な場合は、根拠資料や担当者の確認を得てから扱う。
