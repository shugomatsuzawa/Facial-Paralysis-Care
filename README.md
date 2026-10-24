# 顔面神経麻痺ケアアプリ
<a href="https://apps.apple.com/jp/app/%E9%A1%94%E9%9D%A2%E7%A5%9E%E7%B5%8C%E9%BA%BB%E7%97%BA%E3%82%B1%E3%82%A2/id6448398066?itsct=apps_box_badge&amp;itscg=30200" style="display: inline-block; overflow: hidden; border-radius: 13px; width: 120px; height: 40px;"><img src="https://tools.applemediaservices.com/api/badges/download-on-the-app-store/black/en-us?size=250x83&amp;releaseDate=1683763200" alt="Download on the App Store" style="border-radius: 13px; width: 120px; height: 40px;"></a>

このアプリは、日本で顔面神経麻痺（Bell麻痺・Ramsay Hunt症候群）の重症度の評価に使われている40点法（柳原法）を参考にテストを行い、患者さんの自宅でのリハビリ進捗を記録することを目的としています。
- お手本のイラストと自分のカメラのプレビューを見比べ、「動く」「少し動く」「動かない」の3つのボタンを押すことで顔の筋肉の動きを評価し、スコアを記録します。
- カレンダービューで毎日のスコアの変化を閲覧できます。

## 開発者・エージェント向けコンテキスト

ソース構成、画面遷移、採点・SQLite保存・JSON入出力の仕様、変更時の確認箇所は [コンテキストドキュメント](docs/CONTEXT.md) を参照してください。エージェント向けの作業ルールは [AGENTS.md](AGENTS.md) にまとめています。

## ローカルで実行する

Expo SDK 58を使用します。Node.jsは22.13以降の22系、24.3以降の24系、または26以降を使用してください。

```sh
git clone git@github.com:shugomatsuzawa/Facial-Paralysis-Care.git
cd Facial-Paralysis-Care
npm ci
```

iOSはXcodeとCocoaPods、AndroidはJavaとAndroid SDKを準備し、対象OSの開発ビルドを作成します。SDK更新前の開発クライアントは作り直してください。

```sh
npm run ios
# Androidの場合
npm run android
```

開発ビルドを端末にインストールした後、サーバーのみ起動する場合：

```sh
npm start
```

iOSの最低対応バージョンは16.4です。SDK 58への変更内容と検証範囲は [アップグレード記録](docs/SDK58_UPGRADE.md) を参照してください。Expoの詳細は [公式ドキュメント](https://docs.expo.dev) を参照してください。

## 貢献する
バグを見つけた場合は、[GitHub Issues](https://github.com/shugomatsuzawa/Facial-Paralysis-Care/issues)からできるだけ詳しい再現手順を教えていただけると助かります。  
あなたが医師や専門家の場合、アプリ内ドキュメントの監査や、アプリ機能の提案をして頂けると嬉しいです。  
感想などありましたら私の[Webサイト](https://shugomatsuzawa.com/contact/)やソーシャルメディアからお気軽にご連絡ください。
