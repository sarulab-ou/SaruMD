# 検証記録（最終更新：2026-12-07）

## v0.1.30公開確認（2026-12-07 17:29:22 JST）

実装コミット`e335fc8fe9114cd38aa579e480bb9ba5768746fc`をmasterへpushし、同じコミットをタグ`v0.1.30`として[SaruMD v0.1.30 (Preview)](https://github.com/sarulab-ou/SaruMD/releases/tag/v0.1.30)を公開した。isDraft=false、isPrerelease=trueとリモートタグのコミットを照合した。READMEのタイトル・直接ダウンロード先も0.1.30へ更新済み。

NSIS（10,868,815バイト）・更新用ZIP（13,565,012バイト）・SHA256SUMS.txt（189バイト）の3点を添付した。下書きと公開後のサイズ/GitHub digest、下書きからのダウンロード、公開URLからの認証なしダウンロードは原本のSHA-256と一致した。公開チェックサム自体も原本と一致し、公開READMEのタイトルとexeリンク・リリースページの取得も成功した（`.tools/release-0.1.30/published.json`、`.tools/draft-download-0.1.30/`、`.tools/public-release-0.1.30/`）。

0.1.30のダウンロード専用プローブで生成ZIPのローカル検証と、現在版0.1.29からの公開版の検索・取得・検証が成功した。製品と同じRust/PowerShell経路で13,565,012バイト、SHA-256 `d1844cfebfa048cb17eb4dc177f2d843a3651a0ccc7260b007ed307f66400d54`を確認した。同梱TTF2件のステージ済みバイト列も上流のSHA-256と一致した。ユーザー文書の終了・インストール・実アプリのファイル置き換えは実行していない。下記の公開未実施の記述は実装確認時点の記録であり、実WebView2でのGUI受入（関連付けダブルクリック・最大化を含む）・異なるDPI環境・MSVCビルド・今回版のインストールは引き続き未実施。

## v0.1.30の配布ビルド検証

公開準備として0.1.30へ更新し、READMEのタイトル・直接ダウンロード先と最大化/同梱フォントの案内を更新した。型検査・Vitest19ファイル103件・lint・フロントエンドビルド、Rust core Linux25件/Windows27件・Windows desktopを含むall-targets clippy（-D warnings）・fmtを再確認した（`.tools/validate-0.1.30.log`）。隔離ヘッドレスEdgeの`test:table`・`test:scroll`・`test:zoom`も再実行して成功し、各pipe列のずれは0px、通常/太字・14px/18pxのアンダーバーの最大alphaはすべて255だった。

Windows x64 GNU release exe（35,738,632バイト）・NSIS・更新用ZIPを生成した（`.tools/final-build-0.1.30.log`）。7-Zip検査/隔離展開でexe（NSISマーカーのみ正規化）・DLL・ライセンス・更新スクリプト3件・現行アセット5件（フォント2件を含む）を原本と照合した。ZIPのmanifest内4ファイルも原本と一致した。同梱TTFは上流と同じSHA-256を維持し、配布用通知にフォントの通知3件の全文が含まれることも確認した（`.tools/installer-audit-0.1.30.json`、`.tools/update-artifact-audit-0.1.30.json`、`.tools/font-assets-audit.json`）。製品名と製品/ファイルバージョンはSaruMD/0.1.30と一致した。

インストーラー`SaruMD_0.1.30_x64-setup.exe`は10,868,815バイト、SHA-256 `87d7feb31a33c638a0169d72588075db8f1234e0403c5d0fb7f6861014d02967`。更新用ZIP`SaruMD_0.1.30_x64-update.zip`は13,565,012バイト、SHA-256 `d1844cfebfa048cb17eb4dc177f2d843a3651a0ccc7260b007ed307f66400d54`。出力先は`target/verified/x86_64-pc-windows-gnu/release/bundle/`のnsis/update配下。下記のパッケージ生成未実施の記述は実装確認時点の記録であり、実WebView2でのGUI受入（関連付けダブルクリック・最大化を含む）・異なるDPI環境・MSVCビルド・今回版のインストールは引き続き未実施。既存の大きなJSチャンク・GNUクロスビルド・署名なしの警告は継続する。

## v0.1.30：アンダーバーの視認性

0.1.29で優先したBIZ UDGothicのアンダーバーが薄いという報告を、隔離ヘッドレスEdgeで再現した。同じ`sample_id_01`・`file_name.md`・`__value__`をBIZ UDGothic/MS Gothic/Consolasで14px・18px表示し、PNGを目視確認した。CDPのplatform fontsでも各フォントの実使用を確認した。透明canvasに黒の`_`を描画した際の最大alphaはBIZ UDGothicで64/25、MS Gothicで255/255だった。この数値は今回の描画環境のもので、実ユーザー環境の画素値を測ったものではない（`.tools/font-compare.png`、`.tools/font-compare.json`）。

MS Gothicでも`iiii`・`WWWW`・`日本`は14px時に28px、18px時に36pxで一致したが、実CodeMirrorの太字部分は14px時の半角幅が7pxから8pxに変わり、表の列が19pxずれたため採用しなかった（`.tools/ms-gothic-bold-debug.json`）。Consolasと日本語フォールバックの組み合わせも幅が一致しなかった。

最終実装はUDEV Gothic HS v2.2.0のRegular/Bold（通常幅1:2、合字なし、全角スペース非可視化）を無加工で同梱し、Editorだけで読み込む。公式Release ZIPのSHA-256をGitHubのdigestと照合し、TTFのハッシュと出典を`src/fonts/README.md`に記録した。元フォントを含めたOFL通知を`docs/licenses/`へ収録し、配布用通知の生成処理にも追加した。初期文字幅の計測前に両ウェイトを読み込む。Viewer・メニュー・印刷/PDFは変更していない。表の実描画テストに14px/18pxでアンダーバーの最大alphaが128以上あることの確認を追加した。

最終の型検査・Vitest19ファイル103件・lint・フロントエンドビルドが成功した。隔離Edgeの`test:table`で各列のずれが0px、14px/18pxの通常・太字とも半角4文字と日本語2文字の幅が一致し、アンダーバーの最大alphaは4条件すべて255だった。表示HTML・選択・Undo/Redoも保持した。`test:scroll`・`test:zoom`も成功し、左右追従・クリック位置・3表示モード・50〜300%の倍率・印刷内容を維持した。CDPで実CodeMirrorがカスタムフォントのUDEVGothicHS-Regular/Boldを使うことを確認し、PNGも目視した（`.tools/table-format-smoke-result.json`、`.tools/editor-font-debug.json`、`.tools/editor-font-debug.png`）。

最大化起動の変更を含むWindows x64 GNU release exe（35,739,509バイト）を生成した（`.tools/build-font-maximized.log`）。`dist/assets/`のフォント2件は上流TTFのSHA-256と一致し、exe内に両アセット名があること、生成した配布用通知に3件の全文が含まれることを照合した（`.tools/font-assets-audit.json`）。大きなJSチャンクの警告は継続し、フォント追加によりTTF約7.74MBがフロントエンド出力に増える。今回変更のインストーラー/更新ZIP生成・インストール・実WebView2のGUI受入・異なるDPI環境・commit/push・公開は未実施。

## v0.1.30：ファイルの関連付け起動時の最大化

起動引数から新しい文書を開く際に、TauriのWebviewWindowBuilderで最初から最大化するようにした。初回起動とsingle-instance転送の両方が同じ経路を使う。既に開いている文書の前面化・未保存本文・サイズ状態、アプリ内の開く/リンク/ドロップ・新規文書、更新後の保存状態復元は従来の経路を維持する。

型検査・Vitest19ファイル103件・lint・フロントエンドビルド、Rust core Linux25件/Windows27件・Windows desktopを含むall-targets clippy（-D warnings）・fmtに成功した（`.tools/validate-maximized-launch.log`）。フォント変更と合わせてGNU release exeも生成した。実WebView2での関連付けダブルクリック・最大化のGUI確認、今回変更のインストーラー/更新ZIP生成・インストール・commit/push・公開は未実施。

## v0.1.29公開確認（2026-12-07 11:27:58 JST）

実装コミット`56d065877dcbcab91e6c665c0aed79673c9ddfea`をmasterへpushし、同じコミットをタグ`v0.1.29`として[SaruMD v0.1.29 (Preview)](https://github.com/sarulab-ou/SaruMD/releases/tag/v0.1.29)を公開した。isDraft=false、isPrerelease=trueとリモートタグのコミットを照合した。READMEのタイトル・直接ダウンロード先も0.1.29へ更新済み。

NSIS（6,433,656バイト）・更新用ZIP（9,175,899バイト）・SHA256SUMS.txt（189バイト）の3点を添付した。下書きと公開後のサイズ/GitHub digest、下書きからのダウンロード、公開URLからの認証なしダウンロードは原本のSHA-256と一致した。公開チェックサム自体も原本と一致し、公開READMEのタイトルとexeリンク・リリースページの取得も成功した（`.tools/release-0.1.29/published.json`、`.tools/draft-download-0.1.29/`、`.tools/public-release-0.1.29/`）。

0.1.29のダウンロード専用プローブで生成ZIPのローカル検証と、現在版0.1.28からの公開版の検索・取得・検証が成功した。製品と同じRust/PowerShell経路で9,175,899バイト、SHA-256 `8dd107f56e410a01e9168691e20ec5a5af62d0e6ce4b8e56d0f989451fe3823f`を確認した。ユーザー文書の終了・インストール・実アプリのファイル置き換えは実行していない。下記の公開未実施の記述は実装確認時点の記録であり、実WebView2のGUI受入・MS Gothic単独環境・MSVCビルド・今回版のインストールは引き続き未実施。

## v0.1.29：Editorの日本語等幅フォント

EditorのフォントをCascadia Code優先からBIZ UDGothic → MS Gothic → monospaceへ変更し、合字とカーニングを無効にした。日本語と英数字の混在による表の丸め誤差を抑える。Viewer・メニュー・印刷のフォントは変更せず、表の余白の再調整は明示的な整形操作に任せ、自動保存しない。

隔離ヘッドレスEdgeの`pnpm run test:table`で、日本語・英数字・太字・全角記号を含む14行を再整形し、各pipe列の位置ずれがすべて0pxになった。半角スペースは7px、`iiii`・`WWWW`・`日本`はいずれも28pxだった。表示HTMLと選択、Undo/Redo、再整形の不変も確認した（`.tools/table-format-smoke-result.json`）。従来の「半角1文字以内」ではなく1px以内を合格基準に強化した。実WebView2のGUI受入、MS Gothic単独の環境、パッケージ生成、インストール、commit/push、公開は未実施。

型検査・Vitest19ファイル103件・lint・フロントエンドビルド、Rust core Linux25件/Windows27件・all-targets clippy（-D warnings）・fmtも成功した（`.tools/validate-monospace.log`）。既存の`test:scroll`と`test:zoom`も実描画で成功し、左右追従・クリック位置・数式印刷・50〜300%の倍率・選択とUndo・印刷内容を保持した。大きなJSチャンクの警告は継続する。

公開準備として0.1.29へ更新し、READMEのタイトル・直接ダウンロード先を変更した。型検査・Vitest103件・lint・フロントエンドビルド、Rust core Linux25件/Windows27件・all-targets clippy・fmtを再確認した（`.tools/validate-0.1.29.log`）。隔離ヘッドレスEdgeの`test:table`・`test:scroll`・`test:zoom`も再実行して成功し、表の各pipe列の位置ずれはすべて0pxだった。Windows x64 GNU release、NSIS、更新用ZIPを生成し、7-Zip検査/隔離展開でexe（NSISマーカーのみ正規化）・DLL・ライセンス・更新スクリプト3件・現行アセット3件を原本と照合した。ZIPのmanifest内4ファイルも原本と一致した（`.tools/final-build-0.1.29.log`、`.tools/installer-audit-0.1.29.json`、`.tools/update-artifact-audit-0.1.29.json`）。

インストーラー`SaruMD_0.1.29_x64-setup.exe`は6,433,656バイト、SHA-256 `b4801145f81887105ef30c359f6fbec4544cbe7329a71f90ccee8093a3b1eeb1`。更新用ZIP`SaruMD_0.1.29_x64-update.zip`は9,175,899バイト、SHA-256 `8dd107f56e410a01e9168691e20ec5a5af62d0e6ce4b8e56d0f989451fe3823f`。出力先は`target/verified/x86_64-pc-windows-gnu/release/bundle/`のnsis/update配下。製品名・製品/ファイルバージョンもSaruMD/0.1.29と一致した。既存のGNUクロスビルド・署名なしの警告は継続する。上記のパッケージ生成未実施の記述は実装確認時点であり、実WebView2のGUI受入・MS Gothic単独環境・MSVCビルド・今回版のインストールは引き続き未実施。

## v0.1.28公開確認（2026-12-07 10:40:15 JST）

実装コミット`a79729dc5607dc008d7b5c4e07d5cd5777a24b95`をmasterへpushし、同じコミットをタグ`v0.1.28`として[SaruMD v0.1.28 (Preview)](https://github.com/sarulab-ou/SaruMD/releases/tag/v0.1.28)を公開した。isDraft=false、isPrerelease=trueとリモートタグのコミットを照合した。READMEのタイトル・直接ダウンロード先も0.1.28へ更新済み。

NSIS（6,433,249バイト）・更新用ZIP（9,175,500バイト）・SHA256SUMS.txt（189バイト）の3点を添付した。下書きのサイズ/GitHub digest、下書きからのダウンロード、公開URLからの認証なしダウンロードは原本のSHA-256と一致した。公開チェックサム自体も原本と一致し、公開READMEのタイトルとexeリンク・リリースページの取得も成功した（`.tools/release-0.1.28/published.json`、`.tools/draft-download-0.1.28/`、`.tools/public-release-0.1.28/`）。

0.1.28のダウンロード専用プローブで生成ZIPのローカル検証と、現在版0.1.27からの公開版の検索・取得・検証が成功した。製品と同じRust/PowerShell経路で9,175,500バイト、SHA-256 `e9707b84a3e15397f19186b7a7b8f50c5bd1684c8f8077b0c2bd30875d42c542`を確認した。ユーザー文書の終了・インストール・実アプリのファイル置き換えは実行していない。下記の公開未実施の記述は実装確認時点の記録であり、実WebView2のGUI受入・MSVCビルド・今回版のインストールは引き続き未実施。

## v0.1.28：選択テーブルの整形

「編集 → テーブルを整形」を追加した。選択した行を単一の完全なGFMテーブルとして検査し、セル内容・列寄せを維持して余白と区切り行を揃える。Editorの現在のフォントの表示幅を測り、日本語と英数字が混在しても列境界の誤差が累積しないようにした。未選択・読み取り専用・不完全な表・コードブロック内・上限超過は書き換えない。1回のUndoで戻し、逆方向の選択や前後の段落を保持する。保存処理やプレビュー権限は変更していない。

Vitestの表整形テストは、日本語/英数字の列、左右中央指定、欠けた空セル、エスケープpipe、コード/リンク/太字、全半角・結合文字・絵文字、表示HTMLの一致、冪等性、不正入力の拒否を検査した。編集コマンドでは範囲外の保持、逆方向選択、Undo/Redo、コードブロックと読み取り専用の拒否を確認した。

最終の型検査・Vitest19ファイル103件・lint・フロントエンドビルドが成功した。Rust core Linux25件/Windows27件・all-targets clippy（-D warnings）・fmtも成功（`.tools/validate-table-format.log`）。既存の大きなJSチャンクの警告は継続する。

隔離ヘッドレスEdgeの`pnpm run test:table`が成功した。実際の編集メニューから14行の表を整形し、pipeの実座標のばらつきは最大7.219pxで、半角1文字の8.203px未満だった。表示HTML・前後段落・選択・Undo/Redoと再整形の不変を確認した（`.tools/table-format-smoke-result.json`）。スペースで揃えるため完全なピクセル一致や外部エディターでの同一配置は保証しない。実WebView2のGUI受入、パッケージ生成、インストール、commit/push、公開は未実施。

公開準備として0.1.28へ更新し、READMEのタイトルと直接ダウンロード先を変更した。型検査・Vitest103件・lint・フロントエンドビルド、Rust core Linux25件/Windows27件・all-targets clippy・fmtを再確認した（`.tools/validate-0.1.28.log`）。Windows x64 GNU release、NSIS、更新用ZIPを生成し、7-Zip検査/隔離展開でexe（NSISマーカーのみ正規化）・DLL・ライセンス・更新スクリプト3件・現行アセット3件を原本と照合した。ZIPのmanifest内4ファイルも原本と一致した（`.tools/final-build-0.1.28.log`、`.tools/installer-audit-0.1.28.json`、`.tools/update-artifact-audit-0.1.28.json`）。

インストーラー`SaruMD_0.1.28_x64-setup.exe`は6,433,249バイト、SHA-256 `48118983fa5decedeaeaaa8ced4f5a8ab166cb6d0934c8bf84e6098a1f0d44d5`。更新用ZIP`SaruMD_0.1.28_x64-update.zip`は9,175,500バイト、SHA-256 `e9707b84a3e15397f19186b7a7b8f50c5bd1684c8f8077b0c2bd30875d42c542`。出力先は`target/verified/x86_64-pc-windows-gnu/release/bundle/`のnsis/update配下。既存のGNUクロスビルド・署名なしの警告も継続する。

## v0.1.27公開確認（2026-12-07 10:09:26 JST）

実装コミット`1233b8c4508d382ef13cd84e83515be2c36ed9bf`をmasterへpushし、同じコミットをタグ`v0.1.27`として[SaruMD v0.1.27 (Preview)](https://github.com/sarulab-ou/SaruMD/releases/tag/v0.1.27)を公開した。isDraft=false、isPrerelease=trueとリモートタグのコミットを照合した。READMEのタイトル・直接ダウンロード先も0.1.27へ更新済み。

NSIS（6,419,974バイト）・更新用ZIP（9,163,555バイト）・SHA256SUMS.txt（189バイト）の3点を添付した。下書きのサイズ/GitHub digest、下書きからのダウンロード、公開URLからの認証なしダウンロードは原本のSHA-256と一致した。公開チェックサム自体も原本と一致し、公開READMEのタイトルとexeリンク・リリースページの取得も成功した（`.tools/release-0.1.27/published.json`、`.tools/draft-download-0.1.27/`、`.tools/public-release-0.1.27/`）。

0.1.27のダウンロード専用プローブで生成ZIPのローカル検証と、現在版0.1.26からの公開版の検索・取得・検証が成功した。製品と同じRust/PowerShell経路で9,163,555バイト、SHA-256 `b50651c5777f82aa006cc418b53204a378f59b5f8406b010ad6aad8647ec6ebf`を確認した。ユーザー文書の終了・インストール・実アプリのファイル置き換えは実行していない。下記の公開未実施の記述は実装確認時点の記録であり、実WebView2のGUI受入・MSVCビルド・今回版のインストールは引き続き未実施。

## v0.1.27：Viewerのkによる上移動

0.1.26はi=上・j=下のみを処理し、kは未割り当てだった。kも上移動に追加し、iの上移動とjの下移動を維持した。IME・修飾キー・入力欄・操作ガードを変えず、kの長押しと保護条件も単体テストへ追加した。

Vitest18ファイル96件と隔離ヘッドレスEdgeの`pnpm run test:scroll`が成功した。k/iそれぞれでjの下移動から上へ戻ること、左右追従、本文・選択・Undo・非選択背景・印刷DOMの維持を確認した（`.tools/scroll-smoke-result.json`）。Rust core Linux25件/Windows27件、all-targets clippyとfmtも成功（`.tools/validate-viewer-k.log`）。実WebView2のGUI受入、パッケージ生成、インストール、commit/push、公開は未実施。

型検査・lint・フロントエンドビルドも成功した。既存の大きなJSチャンクの警告は継続する。

公開準備として0.1.27へ更新し、READMEのタイトル・直接ダウンロード先を変更した。型検査・Vitest96件・lint・フロントエンドビルド、Rust core Linux25件/Windows27件・all-targets clippy・fmtを再確認した（`.tools/validate-0.1.27.log`）。Windows x64 GNU release、NSIS、更新用ZIPを生成し、7-Zip検査/隔離展開でexe（NSISマーカーのみ正規化）・DLL・ライセンス・更新スクリプト3件・現行アセット3件を原本と照合した。ZIPのmanifest内4ファイルも原本と一致した（`.tools/final-build-0.1.27.log`、`.tools/installer-audit-0.1.27.json`、`.tools/update-artifact-audit-0.1.27.json`）。

インストーラー`SaruMD_0.1.27_x64-setup.exe`は6,419,974バイト、SHA-256 `725c68a77e7f0f7a1e9cc3efe9915d63579a9d93e2bf22f905c526275ada55d5`。更新用ZIP`SaruMD_0.1.27_x64-update.zip`は9,163,555バイト、SHA-256 `b50651c5777f82aa006cc418b53204a378f59b5f8406b010ad6aad8647ec6ebf`。出力先は`target/verified/x86_64-pc-windows-gnu/release/bundle/`のnsis/update配下。既存のGNUクロスビルド・署名なしの警告も継続する。

## v0.1.26公開確認（2026-12-07 09:39:54 JST）

実装コミット`fad07b419840cf3e6a0758cf1dc5f634f5a8f46d`をmasterへpushし、同じコミットをタグ`v0.1.26`として[SaruMD v0.1.26 (Preview)](https://github.com/sarulab-ou/SaruMD/releases/tag/v0.1.26)を公開した。isDraft=false、isPrerelease=trueとリモートタグのコミットを照合した。READMEのタイトル・直接ダウンロード先も0.1.26へ更新済み。

NSIS（6,424,455バイト）・更新用ZIP（9,163,499バイト）・SHA256SUMS.txt（189バイト）の3点を添付した。下書きのサイズ/GitHub digest、下書きからのダウンロード、公開URLからの認証なしダウンロードは原本のSHA-256と一致した。公開チェックサム自体も原本と一致し、公開READMEのタイトルとexeリンク・リリースページの取得も成功した（`.tools/release-0.1.26/published.json`、`.tools/draft-download-0.1.26/`、`.tools/public-release-0.1.26/`）。

0.1.26のダウンロード専用プローブで生成ZIPをローカル検証し、現在版0.1.25からの公開版の検索・取得・検証も成功した。製品と同じRust/PowerShell経路で9,163,499バイト、SHA-256 `5a10a2a83c5046e47eb4a40e471bfb12569607c48eabb1600d94b4fa87dccb3f`を確認した。ユーザー文書の終了・インストール・実アプリのファイル置き換えは実行していない。下記の公開未実施の記述は実装確認時点の記録であり、実WebView2のGUI受入・MSVCビルド・今回版のインストールは引き続き未実施。

## v0.1.26：Viewerのi/j操作とペイン選択の背景

Viewerでiを上、jを下の3行分スクロールに割り当てた。IME/修飾キー/入力欄を除外し、モーダル・排他処理・印刷中も動作させない。iframeとEditorのfocus/pointerdownから最後の操作対象を識別し、非選択側の背景を#f3f4f5にした。Viewer本文クリックでソースのカーソルを移す際も、フォーカスはViewerに残す。本文・保存・Undo・プレビューのsandbox/CSP/DOMPurifyは維持した。

Vitest18ファイル96件が成功した。キー方向・長押し・IME/修飾キー/入力欄/操作ガード、iframe内外の選択切り替え、メニュー中の選択維持、破棄時のイベント解除、フォーカスを奪わないソース位置移動を検査した。Rust core Linux25件/Windows27件・all-targets clippy（-D warnings）・fmtも成功（`.tools/validate-viewer-keys.log`）。

`pnpm run check`・`pnpm run lint`・`pnpm run build`も成功した。既存の大きなJSチャンクの警告は継続。Windows向けの再パッケージ化やインストールは行っていない。

隔離ヘッドレスEdgeの`pnpm run test:scroll`が成功した。i/jによる実スクロール、左右追従、本文・選択の保持、両側それぞれの非選択背景rgb(243, 244, 245)、Viewerクリック後のフォーカス保持と既存のソース位置合わせを確認した。3表示モードの切り替え、数式4件の印刷DOMも維持した（`.tools/scroll-smoke-result.json`）。既存試験が要求していた「クリックでEditorへフォーカス」を、新仕様の「Viewerに残す」へ更新して確認している。実WebView2でのGUI受入、インストール、commit/push、公開は未実施。

公開準備で0.1.26へ更新し、READMEのタイトルと直接ダウンロード先を変更した。型検査・Vitest96件・lint・フロントエンドビルド、Rust core Linux25件/Windows27件・all-targets clippy・fmtを再確認した（`.tools/validate-0.1.26.log`）。Windows x64 GNU release、NSIS、更新用ZIPを生成し、7-Zip検査/隔離展開でexe（NSISマーカーのみ正規化）・DLL・ライセンス・更新スクリプト3件・現行アセット3件を原本と照合した。ZIPのmanifest内4ファイルも原本と一致した（`.tools/final-build-0.1.26.log`、`.tools/installer-audit-0.1.26.json`、`.tools/update-artifact-audit-0.1.26.json`）。

インストーラー`SaruMD_0.1.26_x64-setup.exe`は6,424,455バイト、SHA-256 `d35212305cc6ed731ab86c0733ea93294a6d4d3dbbc315587f5f6a3c80f7a44e`。更新用ZIP`SaruMD_0.1.26_x64-update.zip`は9,163,499バイト、SHA-256 `5a10a2a83c5046e47eb4a40e471bfb12569607c48eabb1600d94b4fa87dccb3f`。出力先は`target/verified/x86_64-pc-windows-gnu/release/bundle/`のnsis/update配下。既存の大きなJSチャンク・GNUクロスビルド・署名なしの警告は継続する。

## v0.1.25公開確認（2026-11-23 10:25:53 JST）

実装コミット`16bd9627a578d1cf1927e6610cb92b3e90dccc4e`をmasterへpushし、同じコミットをタグ`v0.1.25`として[SaruMD v0.1.25 (Preview)](https://github.com/sarulab-ou/SaruMD/releases/tag/v0.1.25)を公開した。isDraft=false、isPrerelease=trueとリモートタグのコミットを照合した。READMEのタイトルと直接ダウンロード先も0.1.25へ更新済み。

NSIS（6,420,927バイト）・更新用ZIP（9,163,598バイト）・SHA256SUMS.txt（189バイト）の3点を添付した。下書きのアセットサイズ/GitHub digest、下書きからのダウンロード、公開URLからの認証なしダウンロードは原本のSHA-256と一致した。チェックサムファイル自体も原本と一致し、公開READMEのタイトルとexeリンク・リリースページの取得も成功した（`.tools/release-0.1.25/published.json`、`.tools/draft-download-0.1.25/`、`.tools/public-release-0.1.25/`）。

0.1.25のダウンロード専用プローブを生成し、生成ZIPのローカル検証と、現在版0.1.24を指定した公開版の検索・取得・検証が成功した。製品と同じRust/PowerShell経路で9,163,598バイト、SHA-256 `e9b1f700388c62d39f892d97575668164a55c4e3eb9f12e585d1382a793bfa44`を確認した。ユーザー文書の終了・インストール・ファイル置き換えは実行していない。前面化のGUI確認は依然未完了で、専用試験の前提で失敗した事実をリリースノートにも明記した。

## v0.1.25：同一ファイル再オープン時の前面化

既存の所有文書判定は維持し、再オープン時のshow/unminimize/set_focusの個別呼び出しを、所有UIスレッドで実行するWindowsネイティブ処理へ変更した。最小化は同期的に復元し、通常/最大化を維持する。可視の所有ポップアップがあればそちらを前面にし、保存ダイアログを隠さない。SetForegroundWindowの拒否は通知し、常時最前面や疑似入力、汎用IPCの権限は追加しない。ユーザーの未保存本文を再読み込みする処理も追加していない。

型検査、Vitest17ファイル93件、lint、フロントエンドビルドが成功した。Rust coreのLinux25件/Windows27件、Windows desktop/Linux coreのall-targets clippy（-D warnings）、fmtが成功した（`.tools/validate-focus.log`）。既存の所有権テストは再オープン/ハードリンクでもウィンドウを増やさず未保存本文を保持することを検査する。

通常・最小化・最大化・非表示・所有ポップアップの前面化をGetForegroundWindow/IsIconic/IsZoomedで確認する専用Windowsテストを追加した。対話デスクトップを必要とするため既定ではignoreし、明示的に実行する。初回のdesktop libテストはランタイムDLL依存、debug integrationビルドはGNU DLLのexport ordinal上限で失敗したため、検証をrelease integrationビルドへ分離した。実SaruMDの関連付けダブルクリックからのGUI受入、インストール、commit/push、公開は行っていない。

release integrationのコンパイルは成功したが、テスト準備用ウィンドウに対するSetForegroundWindowが拒否され、対象処理を検査する前提で失敗した（`.tools/test-focus-native-release.log`）。この実行環境では前面化のGUI検証は未完了であり、成功とは扱わない。既に対象が前面の場合は成功として扱うガードも追加した。ユーザーの対話起動でsingle-instanceの許可受け渡しを通す実アプリの確認が必要。

公開準備として0.1.25へ更新し、READMEのタイトル・直接ダウンロード先を変更した。型検査・Vitest93件・lint・フロントエンドビルド、Rust core Linux25件/Windows27件・all-targets clippy・fmtを再確認した（`.tools/validate-0.1.25.log`）。Windows x64 GNU release、NSIS、更新用ZIPを生成し、7-Zip検査/隔離展開、exe（NSISマーカーのみ正規化）・DLL・ライセンス・現行アセット3件・更新スクリプト3件をビルド原本と照合した。ZIPのmanifest内4ファイルも原本と一致する。既存の大きなJSチャンク・GNUクロスビルド・署名なしの警告は継続。

インストーラー`SaruMD_0.1.25_x64-setup.exe`は6,420,927バイト、SHA-256 `78b9e56e017e85c0ae20bab6bf81c58bf8ed39bde998db0f86c3e55955a3f473`。更新用ZIP`SaruMD_0.1.25_x64-update.zip`は9,163,598バイト、SHA-256 `e9b1f700388c62d39f892d97575668164a55c4e3eb9f12e585d1382a793bfa44`。出力先は`target/verified/x86_64-pc-windows-gnu/release/bundle/`のnsis/update配下（`.tools/final-build-0.1.25.log`、`.tools/installer-audit-0.1.25.json`、`.tools/update-artifact-audit-0.1.25.json`）。

## v0.1.24公開確認（2026-11-21 17:39:23 JST）

実装コミット`7653a8815307b963b8adc187a614d8ba68a944a5`をmasterへpushし、同じコミットをタグ`v0.1.24`として[SaruMD v0.1.24 (Preview)](https://github.com/sarulab-ou/SaruMD/releases/tag/v0.1.24)を公開した。isDraft=false、isPrerelease=trueとタグのコミットを確認済み。READMEのタイトル・直接ダウンロード先も0.1.24へ更新した。

NSIS（6,416,966バイト）・更新用ZIP（9,163,531バイト）・SHA256SUMS.txt（189バイト）の3点を添付した。下書きの各アセットのサイズ/GitHub digestとビルド原本を照合し、下書きからのダウンロードと公開URLからの認証なしダウンロードでも両配布物のSHA-256が一致した。公開チェックサム自体も原本と一致し、公開READMEのタイトルとexeリンク、リリースページの取得も成功した（`.tools/release-0.1.24/published.json`、`.tools/draft-download-0.1.24/`、`.tools/public-release-0.1.24/`）。

0.1.24のダウンロード専用プローブを生成した。生成ZIPのローカル検証と、現在版0.1.23を指定した公開版の検索・取得・検証が成功し、製品と同じRust/PowerShell経路で0.1.24の9,163,531バイトとSHA-256 `957742af78faa8cb1bb11236c118f792385f89cd2885c3c9a55facecfe2ea100`を確認した。プローブはユーザー文書の終了・インストール・実アプリのファイル置き換えを行っていない。実WebView2のGUI受入と今回版のインストールは引き続き未実施。

## v0.1.24：Editor/Viewerの同時拡大・縮小

Ctrl+; / Ctrl++で拡大、Ctrl+-で縮小、Ctrl+0で100%へ戻す処理を追加した。50〜300%の10%刻みで、プレビューからもキーを転送し、CodeMirrorとiframeの本文・見出し・コードへ同じ倍率を反映する。表示メニューの項目・ショートカット、フッターの現在倍率、更新用状態への倍率保存も追加した。IME・AltGr・Metaの保護、文書・選択・Undoと閲覧位置、印刷/PDFの内容と文字サイズを維持する設計。

Vitest17ファイル93件が成功した。Rust coreはLinux25件・Windows27件、Windows desktop/Linux coreのall-targets clippy（-D warnings）とfmtが成功した（`.tools/validate-0.1.24.log`）。倍率フィールドのない0.1.23形式を100%として読み、不正倍率を拒否するテストを含む。

隔離ヘッドレスEdgeの`pnpm run test:zoom`が成功した。110%時にEditor15.4px/Viewer16.5px、120%時に16.8px/18px、上下限300%/50%の実フォントサイズを確認した。本文・選択・Undo・メニューの文字サイズ・印刷DOMが不変で、各モードや連打後の実閲覧位置の差は最大0.014行だった（`.tools/zoom-smoke-result.json`）。`pnpm run test:session`も成功し、3モード・選択・左右比率32%・倍率180%・閲覧位置/末尾を再生成後に復元した（`.tools/session-smoke-result.json`）。実WebView2でのJIS/US物理キーボード操作・アプリ更新のGUI受入、MSVCビルド、今回版のインストールは未実施。

`pnpm run check`・`pnpm run lint`・`pnpm run build`、既存の`pnpm run test:scroll`、`pnpm run test:update`も成功した。Windows x64 GNU releaseとNSIS/更新用ZIPを生成し、7-Zip検査/隔離展開、exe（NSISマーカーのみ正規化）・DLL・ライセンス・更新スクリプト3件・現行アセットの同梱を照合した。アセットは`index-3NFNJtBD.js`、`index-Cm-HE6Pg.css`、`preview-worker-C5lvkIXX.js`。更新manifestの4ファイルも原本と一致した（`.tools/final-build-0.1.24.log`、`.tools/installer-audit-0.1.24.json`、`.tools/update-artifact-audit-0.1.24.json`）。大きなJSチャンク・GNUクロスビルド・署名なしの警告は継続する。

インストーラー`SaruMD_0.1.24_x64-setup.exe`は6,416,966バイト、SHA-256 `e5524ddc1dd358656cfdffd71905514c3ad6e571c3bdab822cb71811b0f1f719`。更新用ZIP`SaruMD_0.1.24_x64-update.zip`は9,163,531バイト、SHA-256 `957742af78faa8cb1bb11236c118f792385f89cd2885c3c9a55facecfe2ea100`。出力先は`target/verified/x86_64-pc-windows-gnu/release/bundle/`のnsis/update配下。

## v0.1.23公開確認（2026-11-14 10:32:44 JST）

表示モード・ツールメニュー・更新後の復元を同じ0.1.23へまとめ、READMEのタイトル・直接ダウンロード・開発手順の配布先を0.1.23へ更新した。実装コミット`261d6907a93b07b55964d7df77176a1714f4b31d`をmasterへpushし、同じコミットをタグ`v0.1.23`として[SaruMD v0.1.23 (Preview)](https://github.com/sarulab-ou/SaruMD/releases/tag/v0.1.23)を公開した。isDraft=false、isPrerelease=true、タグのコミットも照合済み。

NSIS（6,414,841バイト）・更新用ZIP（9,158,788バイト）・SHA256SUMS.txt（189バイト）の3点を添付した。下書きからのダウンロードと公開URLからの認証なしダウンロードが成功し、両方でビルド原本のSHA-256に一致した。公開チェックサム自体も原本と一致する。公開READMEのタイトルとexe直接リンク、公開リリースページも取得できた（`.tools/release-0.1.23/published.json`、`.tools/draft-download-0.1.23/`、`.tools/public-release-0.1.23/`）。

0.1.23の更新検証プローブを生成し、生成ZIPのローカル検証と、現在版0.1.22を指定した公開版の検索・取得・検証が成功した。製品と同じRust/PowerShell経路で0.1.23の9,158,788バイトとSHA-256 `5cd9dded74f59e633bcdcf5520468347efe956bd9d10154db1a8eccd5d92ba81`を確認した。プローブはアプリの終了・ファイル置き換え・インストールを実行していない。公開向けの文書更新後のlintも成功した。

下記の「未公開」「commit/push・公開は未実施」は公開前の実装検証時点の記録である。実機WebView2での更新からウィンドウ復元までのGUI受入、Explorerの実画面操作、MSVCビルドと今回版のインストールは引き続き未実施。

## 開発版0.1.23への追加：更新後の文書・位置・モード復元

アプリ内更新の保存/破棄確認後、所有文書のパス、カーソル・選択、論理スクロール行/末尾、表示モード、左右比率、ウィンドウの位置・サイズ・最大化を専用一時JSONへ引き継ぐようにした。原本への自動保存や未保存本文の保存は追加していない。再起動時は1文書1ウィンドウで開き、UIへ一度だけ状態を渡す。消失したファイルは通知して残りを続ける。通常起動・インストーラー・手動ZIP更新は対象外。この機能のある版から開始する更新で利用できる。

Vitestは16ファイル82件成功。Rust coreはLinux24件/Windows26件、Windows desktop/Linux coreのall-targets clippy（-D warnings）とfmt checkが成功した（`.tools/validate-session-0.1.23.log`）。複数文書のJSON往復、本文を含まないこと、日本語/空白/&入りのパス、不正schema・相対パス・不正位置・非有限値・巨大JSONを検査した。選択の逆向きとファイル短縮時の丸め、初期描画前/非表示ペイン/末尾の復元も確認した。

隔離ヘッドレスEdgeでページを4回再生成する`pnpm run test:session`が成功した。3表示モード、選択と32%比率、120.4行付近の閲覧位置を再現し、実viewportの差は最大0.0034行だった。末尾は新しいレイアウトの末尾へ移動した（`.tools/session-smoke-result.json`）。`pnpm run test:update`の隔離ダミーexe試験では、新版再起動・置き換え失敗時の旧版再起動・新版起動失敗からの旧版再起動・実EncodedCommand補助プロセスで同じ復元JSONの受け取りと消費を確認した。元の文書/アンインストーラーの保持、ZIP検証とロールバックも成功した。

`pnpm run check`、`pnpm run lint`、`pnpm run build`も成功した。既存の`pnpm run test:scroll`は左右連動・3モード往復・位置クリック・数式印刷4件を維持した。Windows x64 GNU release/NSISと更新用ZIPを再生成し、7-Zip検査/隔離展開、exe（NSISマーカー正規化のみ）・DLL・ライセンス・更新スクリプト3件・現行アセットの一致を確認した。現行アセットは`index-C8rx09jF.js`、`index-CqUN7e0d.css`、`preview-worker-C5lvkIXX.js`。ZIPのmanifest内4ファイルはビルド原本と一致し、ProductVersion=0.1.23、`sha256sum -c SHA256SUMS.txt`は両方OK。

今回のインストーラーは`target/verified/x86_64-pc-windows-gnu/release/bundle/nsis/SaruMD_0.1.23_x64-setup.exe`、6,414,841バイト、SHA-256 `f5970fc9c3d2b3d793a30bba7ec9d626ca5b8f70bd567d7c204fa7891689c12c`。更新用ZIPは`bundle/update/SaruMD_0.1.23_x64-update.zip`、9,158,788バイト、SHA-256 `5cd9dded74f59e633bcdcf5520468347efe956bd9d10154db1a8eccd5d92ba81`。今回の結果が下記の表示モード単独ビルドの配布物を置き換える（`.tools/final-build-0.1.23.log`、`.tools/installer-audit-0.1.23.json`、`.tools/update-artifact-audit-0.1.23.json`）。大きなJSチャンク・GNUクロスビルド・署名なしの警告は継続する。

実WebView2での更新から複数ウィンドウの再起動・画面配置までを通すGUI試験、Explorerの実画面操作、MSVCビルド、インストール、commit/push、公開は未実施。

## 開発版0.1.23への追加：ツールから保存先フォルダーを開く

未公開0.1.23の表示モード変更を保持し、「ツール (T) → エクスプローラーでフォルダーを開く」を追加した。未保存の新規文書では項目を無効にし、保存成功・保存先変更に応じて更新する。引数なしの限定IPCで所有文書の親フォルダーをRust側から取得し、通常のWindowsパスへ整形して既存のopenerへ渡す。汎用のfs/shell権限や呼び出し元による任意パスの指定は許可していない。本文を保存・変更する処理は追加していない。

Rustの文書テストで未保存文書・未知の所有者の拒否、日本語/空白/&/括弧入りのフォルダー、未保存の編集と原本の保持、名前を付けて保存後の切り替え、ファイル削除後も既存フォルダーを取得できること、フォルダー消失時のエラーを確認した。フロントエンドではAlt+Tと無効項目、プレビュー内からのAlt+T転送、表示→ツール→ヘルプ間のキー移動を検査した。全項目が無効な場合にエディターへフォーカスを残さないよう、メニューのトリガーをフォーカスする。

## 表示モード単独実装時点の記録（0.1.23・後続変更前）

「表示 (V)」と左右分割・エディターのみ・ビューアーのみを追加した。単独表示は横幅いっぱいにし、非表示のペインと分割境界をTabの対象から外す。本文・選択・Undo・分割比率を維持し、ウィンドウごとに独立した初期値「左右分割」を使う。ビューアーのみの本文クリックはソースへ移動せず、明示的な編集コマンドはエディターを表示してから処理する。印刷/PDFの本文スナップショットは表示モードと独立して使う。ネイティブ権限・文書I/O・sandbox/CSPは変更していない。

`pnpm run check`、Vitest 15ファイル76件、`pnpm run lint`、`pnpm run build`が成功した。3モードのDOM保持・選択状態、Alt+Vとradio menuitemのキーボード操作、iframeからのAlt+V転送、単独表示中に非表示ペインへ同期を書き込まないこと、明示的な編集操作で位置復元を中断できることを検査した。RustはLinux core20件・Windows core22件、Windows desktop/Linux coreのall-targets clippy（-D warnings）、fmt checkが成功した（`.tools/validate-0.1.23.log`）。依存通知を502パッケージ分再生成した。

隔離したヘッドレスEdgeの実描画試験が成功した（`.tools/scroll-smoke-result.json`）。単独ペインが全幅1,239px、非表示側が0pxとなり、元の32%分割へ復帰した。未保存の追記・カーソル・Undoを保持し、往復後の本文位置のずれは0.125pxだった。ビューアーのみの本文クリックでソースを動かさず、プレビューを非表示にした状態でも印刷DOMに4件の数式を保持した。非表示から戻したCodeMirrorの再計測で発生した位置ずれは、一時的なスクロール変化を復元の基準へ取り込まないよう修正して解消した。リンクのOS起動と実WebView2のGUI受入を検証したものではない。

Windows x64 GNU release・NSIS生成・更新用ZIP生成が成功した（`.tools/final-build-0.1.23.log`）。7-Zip検査と隔離展開、NSISマーカーのみを正規化したexe、DLL・ライセンス・更新用PowerShell3件、現行アセット`index-BFw5RsjQ.js`・`index-CqUN7e0d.css`・`preview-worker-C5lvkIXX.js`の同梱を確認した。ZIPのmanifest内4ファイルはビルド原本と一致し、ProductName=SaruMD、ProductVersion=0.1.23、両配布物の`sha256sum -c SHA256SUMS.txt`もOKだった（`.tools/installer-audit-0.1.23.json`、`.tools/update-artifact-audit-0.1.23.json`）。

インストーラーは`target/verified/x86_64-pc-windows-gnu/release/bundle/nsis/SaruMD_0.1.23_x64-setup.exe`、6,392,227バイト、SHA-256 `c419bb97128e5f224932c6f28d326c81246b49719d7cff7ccb74f942cdbe7d0f`。更新用ZIPは`bundle/update/SaruMD_0.1.23_x64-update.zip`、9,113,173バイト、SHA-256 `c43c12c8ce64a70fc1744f4fe604acbd9d1c8aad71da7ba4739fc53b7b74b927`。既存の大きなJSチャンク・クロスビルド・署名なし警告は継続する。

実WebView2での3モードのGUI受入、MSVCビルド、今回の版のインストール・commit/push・GitHub Releases公開は行っていない。READMEの公開版タイトルとダウンロードは0.1.22を維持し、開発版0.1.23の操作を追記した。

## v0.1.22公開結果

ZIP更新の実装と公開資料をコミット`09891b72799883a9ea420b0c25e9d4b914d9eb8b`としてmasterへpushし、2026-11-13 14:08:34 JSTに[SaruMD v0.1.22](https://github.com/sarulab-ou/SaruMD/releases/tag/v0.1.22)を公開した。APIで`draft=false`、`prerelease=true`を確認し、タグの対象も同コミットと一致した。Assetsは初回導入用exe（6,391,970バイト、SHA-256 `7c6442ca9c2afbd414faca4687c1dcaaf8258ed7e8a1b342295ab42ff1538286`）、更新用ZIP（9,113,238バイト、SHA-256 `bd06b98f802f89d8fcfb2ebd43e3c03a7c2728adcf0b20ead4a44a0b1b244ebd`）、両方を含む`SHA256SUMS.txt`の3点。GitHub側digestもローカルの配布物と一致した。

認証ヘッダー・Cookie・curl設定ファイルを使わず公開URLから3点を取得し、`sha256sum -c SHA256SUMS.txt`でexe/ZIPの両方がOKだった。公開READMEは原本とバイト一致し、リリースHTMLの直接リンクも確認した（`.tools/public-release-0.1.22/`）。さらに0.1.22のdownload-onlyプログラムへ比較元0.1.21を指定し、製品と同じRust/PowerShell処理で公開版0.1.22の検出・ZIP/チェックサムの実ダウンロード・ハッシュ照合・展開内容の検証まで成功した（`.tools/update-published-0.1.22-probe.log`）。これは旧0.1.21プログラムをZIP方式へ変更したという意味ではない。インストール先の置き換えや実アプリの終了は行っていない。

公開前のPrettier全体・Git差分チェック、NSIS/ZIPの同梱照合と両チェックサムの検査も成功した。実装・依存・配布物は検証済みビルドから変更していないため、以下のフロントエンド69件・Linux core20件・Windows core22件・clippy・fmt・隔離した置き換え/復元/再起動試験を引き継ぐ。実公開ZIPの取得・検証は今回確認済みとなったが、実アプリでの保存確認からZIP更新・再起動までのGUI受入とMSVCビルドは引き続き未実施。過去のリリースは保持した。

## v0.1.22公開準備

ユーザーの「release add commit push」の指示を受け、ZIP更新へ変更した0.1.22を公開対象とした。READMEのタイトル・直接ダウンロード・ZIPリンク、開発ガイド、告知案を0.1.22へ更新し、`docs/releases/v0.1.22.md`へ移行手順・確認範囲・両ファイルのSHA-256を記載した。以下の自動検査と検証済みの配布物を引き継ぎ、初回導入用exe・更新用ZIP・SHA256SUMS.txtの3点を公開する。以下の未公開・未適用の記述はビルド作成時点の履歴として保持する。

## 更新版0.1.22：インストーラーを起動しないZIP更新

アプリ内更新を、固定GitHubリポジトリの`SaruMD_<version>_x64-update.zip`を取得して4つのアプリファイルを置き換える方式に変更した。ZIPとmanifestの版・パス・サイズ・SHA-256、exeのProductVersionを検証する。保存確認と複数文書の順次終了は既存の保護を維持し、ZIPの検証と書き込み可能性の確認が終わるまで終了要求を送らない。終了後はバックアップ付きFile.Replaceでexeを最後に置き換え、新版を直接再起動する。関連付け・アンインストーラー・文書・ユーザーデータには触れない。ZIPがない場合のNSISへのフォールバックもない。

`scripts/package-update.ps1`で実行ファイル・DLL・ライセンス2件と`update.json`をまとめる。同じ入力の再パッケージ化はバイト一致し、NSISがある場合はZIPとexeの両方のチェックサムを生成する。今後の公開時はexe・ZIP・SHA256SUMS.txtの3点を添付する。公開済み0.1.21の更新処理は旧仕様のままなので、初回移行はインストーラーまたは終了後の手動ZIP展開が必要である。READMEの公開版タイトルとリンクは0.1.21を維持した。

Windows PowerShell 5.1の隔離テストが成功した（`.tools/update-zip-tests.json`）。実際の共通処理とローカル生成の模擬exeを使い、親プロセスの終了待ち、ファイル置き換えと新版再起動、日本語・空白入りの更新先、文書/アンインストーラーの保持を確認した。DLLの排他ロックで途中失敗した場合と、新版が起動直後に非0で終了した場合は、旧ファイルのハッシュ復元と旧版再起動を確認した。パストラバーサル・重複・リンク属性・版/サイズ違い・改変されたpayloadの拒否も成功した。補助プロセスの実際のEncodedCommand経路で更新・再起動・ZIP/payloadキャッシュ掃除まで成功した。エラー時のMessageBoxだけコンソールへ差し替え、ユーザーの実アプリや文書は変更していない。

統合確認で、起動元から継承されたPSModulePathによってWindows PowerShell 5.1のGet-FileHashを読み込めないケースを検出し、子プロセスのモジュール検索先をWindows標準へ固定した。日本語スクリプトはBOM付きUTF-8で保存し、ネイティブ呼び出しをEncodedCommandに統一した。修正後、実際のRust→PowerShell経路でローカルZIPのハッシュ・展開・再検証が成功した（`.tools/update-native-local-0.1.22.log`）。GitHubへの実接続で現在版0.1.22に新しい公開版がない判定も成功した（`.tools/update-current-probe-0.1.22.log`）。ローカル検査ではGitHub形式の模擬メタデータを使い、公開ZIPを取得したとの主張はしない。

`pnpm run check`、Vitest 14ファイル69件、`pnpm run lint`、`pnpm run build`、Rust Linux core20件・Windows core22件、Windows desktop/Linux coreのall-targets clippy（-D warnings）、fmt checkが成功した（`.tools/validate-0.1.22.log`）。Windows固有の試験は更新ロック中の起動待ちと解除後の復帰も確認する。`pnpm run package:update`と`pnpm run test:update`も成功した。パッケージ化スクリプト側にもWindows標準モジュールの検索先を指定し、pnpm経由でもGet-FileHashを使用できることを確認した。依存通知は502パッケージ分を再生成した。

最終Windows GNU releaseとNSISが成功した（`.tools/final-build-0.1.22.log`）。exeのProductVersion=0.1.22、現行3アセット（`index-l0lks9X4.js`、`index-8pPc7Cnx.css`、`preview-worker-C5lvkIXX.js`）、更新用PowerShell3件、DLL・ライセンス通知の同梱一致を確認した。NSIS識別マーカーだけを正規化したexeはビルド原本と一致した（`.tools/installer-audit-0.1.22.json`）。ZIP/NSISの7-Zip検査・隔離展開とZIPのmanifest内4ファイルの原本一致も成功し、最終製品ZIPを実際のRust→PowerShell経路で再検証した（`.tools/update-artifact-audit-0.1.22.json`、`.tools/update-native-build-0.1.22.log`）。配布スナップショットの両ファイルは`sha256sum -c SHA256SUMS.txt`でもOKだった。

成果物は`target/verified/x86_64-pc-windows-gnu/release/bundle/update/SaruMD_0.1.22_x64-update.zip`、9,113,238バイト、SHA-256 `bd06b98f802f89d8fcfb2ebd43e3c03a7c2728adcf0b20ead4a44a0b1b244ebd`。初回導入用は`bundle/nsis/SaruMD_0.1.22_x64-setup.exe`、6,391,970バイト、SHA-256 `7c6442ca9c2afbd414faca4687c1dcaaf8258ed7e8a1b342295ab42ff1538286`。既存の大きなJSチャンク・GNUクロスビルド・署名なしの警告は継続する。

実アプリでの保存確認→ZIP更新→再起動全体のGUI受入、実公開ZIPのダウンロード、MSVCビルドは未実施。複数ファイル全体の原子性や電源断からの自動回復は保証しない。失敗結果が不確定な場合はバックアップを保持する。既存の0.1.21実機確認記録は以下へ残す。今回の変更についてcommit/push・Releases公開は行っていない。インストール済みの実アプリには今回の変更を適用していない。

## v0.1.21の導入・ヘルプメニューの実機確認

「ヘルプ (H)」内の「バージョン情報」「更新」の依頼を受け、公開版0.1.21に両項目が実装済みであることを確認した。このPCの導入済みexeは0.1.20で、SaruMDの起動プロセスはなかった。公開時に検証したインストーラーのSHA-256を再照合し、`/P /UPDATE`で更新した。終了コード0、インストール先`%LOCALAPPDATA%\SaruMD\SaruMD.exe`のProductVersion=0.1.21を確認した。文書の強制終了は行っていない。

導入済みアプリを新規の空文書で起動し、Windows/WebView2実画面で「ヘルプ (H)」→「バージョン情報」にSaruMD 0.1.21とMITライセンスが表示されること、Escで戻れることを確認した。Alt+Hで同メニューを開き、「更新…」をクリックしてGitHubへ接続し、「新しい更新はありません。現在：SaruMD 0.1.21」と表示されることを確認した。OKで戻り、フッターが「最新版を使用しています」へ変わった。確認後は空文書のヘルプメニューを開いた状態で残した。

実装変更はない。既存のjsdomメニュー検査も成功した。ここで確認したのはインストーラー単体による導入と、導入後のヘルプ・更新なしの導線である。アプリ内更新による複数文書の保存/終了確認から補助プロセス・インストール・自動再起動までの一連のGUI受入は引き続き未実施。以下の公開時点の検証記録は履歴として保持する。

## v0.1.21公開結果

GitHub更新機能と公開資料をコミット`8ab65fb8d3c9be3d8ea5fcff7f1674072f9fecb1`としてmasterへpushし、2026-11-13 13:33:41 JSTに[SaruMD v0.1.21](https://github.com/sarulab-ou/SaruMD/releases/tag/v0.1.21)を公開した。APIで`draft=false`、`prerelease=true`を確認し、公開タグの対象も同コミットと一致した。Assetsは`SaruMD_0.1.21_x64-setup.exe`（6,387,866バイト）と`SHA256SUMS.txt`で、GitHub側digestは検証済み成果物のSHA-256 `09978db73c3a31339a44635c5627478d4bd96f718387f23776ee376683ad3600`と一致した。

認証ヘッダー・Cookie・curl設定ファイルを使わず公開URLから両Assetsを取得し、`sha256sum -c SHA256SUMS.txt`でOKを確認した。公開READMEは原本とバイト一致し、リリースHTMLにもexeへの直接リンクを確認した（`.tools/public-release-0.1.21/`）。さらに製品と同じRust取得・検証関数を使うdownload-only exampleで、比較元0.1.20から公開版0.1.21の検出・実ダウンロード・6,387,866バイトとSHA-256の照合が成功した（`.tools/update-published-0.1.21-probe.log`）。インストーラーは実行していない。

公開前のPrettier全体・Git差分チェック、7-Zip検査、同梱exe/現行アセット/更新用PowerShell/DLL/ライセンス照合も成功した。実装・依存・配布物はビルド後に変更していないため、以下のフロントエンド69件、Linux core20件・Windows core21件、clippy・fmtと代替関数による更新導線検査を引き継ぐ。実際の上書き更新・再起動のWindows/WebView2 GUI受入、MSVCビルドは未実施のままである。過去のリリースは保持した。

## v0.1.21公開準備

ユーザーの「release add commit push」の指示を受け、GitHubからの更新機能を追加した0.1.21を公開対象とした。READMEのタイトル・直接ダウンロードリンク、開発ガイド、告知案を0.1.21へ更新し、`docs/releases/v0.1.21.md`に変更点・初回導入手順・確認範囲・SHA-256を記載した。以下の自動検査と検証済みインストーラーを引き継ぐ。以下の「未コミット・未公開」はビルド作成時点の履歴として保持する。

## 更新版0.1.21：ヘルプからGitHub更新

「ヘルプ (H) → 更新…」を追加した。固定リポジトリの公開済みリリース（試用版を含む）を比較し、新しい版のNSISだけを取得する。GitHub APIのdigest、SHA256SUMS.txt、実バイト数とSHA-256を照合してから通常の保存/終了確認を1ウィンドウずつ行う。キャンセル・保存失敗・通信/検証失敗では更新を止める。更新元ウィンドウの予約と終了セッションを使い、競合する更新や終了中の新規オープンを抑止する。最後の文書の確認後に補助プロセスを起動し、旧プロセスの終了を待って同じ場所へインストール・再起動する。コード署名や独立した更新署名の検証ではない。

型検査、Vitest 14ファイル69件、ESLint、Vite buildが成功。RustはLinux core20件・Windows core21件、Windows desktop/Linux coreのall-targets clippy（-D warnings）、fmt checkが成功した（`.tools/validate-0.1.21.log`）。依存通知を再生成し502パッケージ分を確認した。Windows PowerShellの両スクリプトは構文解析を通過した。

実際のメニュー定義・更新ハンドラー・更新ダイアログをjsdomへ読み込み、Alt+Hと矢印キー、更新なしの表示、実行中のボタン無効化、更新候補とキャンセル後の予約解除を確認した（`.tools/update-menu-probe-result.json`）。ネイティブブリッジとshowModalは代替関数であり、Windows/WebView2のGUI受入とは区別する。

製品と同じRustダウンロード関数を使うrelease exampleで、比較用バージョン0.1.19からGitHub公開版0.1.20を実際に取得した。6,311,609バイト、SHA-256 `ec4453e6221fc4246dba1dff7187cf9944f75e8ea1466c86cfe807f9d64b3ef0`の照合に成功した（`.tools/update-download-probe-result.log`）。0.1.21を比較元にした「新しい更新なし」も成功した（`.tools/update-current-probe-result.log`）。このexampleは取得だけを行い、インストーラーを実行しない。MinGWのdebug exampleはexport ordinal上限でリンクに失敗したため、releaseで生成・実行した。

実際のmain.tsのclose関数と更新終了イベント処理を読み込んだ代替関数の検査で、終了キャンセル、保存先選択キャンセル、終了コマンド失敗、既存モーダルでは更新キャンセルだけを行い、保存成功時は最新revisionを終了ガードへ渡すことを確認した（`.tools/update-close-probe-result.json`）。ダイアログ・保存・ネイティブ終了は代替関数で、ユーザーの実文書は閉じていない。

補助PowerShellはインストーラーを模したローカル生成exeで試験し、親プロセス終了待ち（2,613ms）、SHA-256、`/P /UPDATE /R /D=C:\SaruMD test (日本語)`の引き渡し、終了コード確認、自分の一時ディレクトリの非再帰削除が成功した（`.tools/update-helper-probe/result.json`）。実製品のNSISテンプレートにも、パッシブ/更新モードと/Rによる再起動処理を確認した。この試験は実インストールではない。

Windows x64 GNU releaseとNSIS生成が成功した（`.tools/final-build-0.1.21.log`）。7-Zipの`t`・隔離展開、NSIS識別マーカーだけを正規化したexeの一致、DLL・LICENSE・第三者通知の一致、両PowerShellスクリプトのバイト一致を確認した。現行3アセット（`index-DTQ_8La0.js`、`index-8pPc7Cnx.css`、`preview-worker-C5lvkIXX.js`）とProductName=SaruMD、ProductVersion=0.1.21の同梱を確認した（`.tools/installer-audit-0.1.21.json`）。成果物は`target/verified/x86_64-pc-windows-gnu/release/bundle/nsis/SaruMD_0.1.21_x64-setup.exe`、6,387,866バイト、SHA-256 `09978db73c3a31339a44635c5627478d4bd96f718387f23776ee376683ad3600`。既存の大きなJSチャンク・署名なし・クロスビルド警告は継続する。Prettier全体とGit差分チェックも成功した。

Windows/WebView2実アプリの更新ボタン操作から実NSIS更新・再起動までのGUI受入、MSVCビルドは未実施。既存アプリの文書やインストール先を検証目的で変更していない。READMEの公開版タイトル・ダウンロードは0.1.20を維持し、0.1.21以降の操作を追記した。commit/push・GitHub Releases公開は行っていない。

## v0.1.20公開結果

印刷・PDF用の名前と公開資料をコミット`c83a27879174affe12031d70ba7fc14581e7d4dc`としてmasterへpushし、2026-11-08 09:22:13 JSTに[SaruMD v0.1.20](https://github.com/sarulab-ou/SaruMD/releases/tag/v0.1.20)を公開した。APIで`isDraft=false`、`isPrerelease=true`を確認し、公開タグの対象も同コミットと一致した。Assetsは`SaruMD_0.1.20_x64-setup.exe`（6,311,609バイト）と`SHA256SUMS.txt`で、GitHub側digestは検証済み成果物のSHA-256 `ec4453e6221fc4246dba1dff7187cf9944f75e8ea1466c86cfe807f9d64b3ef0`と一致した。

認証ヘッダー・Cookie・curl設定ファイルを使わず公開URLから両Assetsを取得し、`sha256sum -c SHA256SUMS.txt`でOKを確認した。公開READMEは原本とバイト一致し、リリースHTMLにもexeへの直接リンクを確認した（`.tools/public-release-0.1.20/`）。公開前のPrettier全体・Git差分チェック、7-Zip検査、同梱exe/アセット/DLL/ライセンス照合も成功した。ビルド後に実装・依存・配布物は変更していないため、以下の64件のフロントエンドテスト・Rust検査・命名とrefreshのDOM確認を引き継ぐ。印刷/PDF保存ダイアログとドライバー別既定名、実プリンターへの印刷、インストーラー全体のGUI受入は未検証のままである。過去のリリースは保持した。

## v0.1.20公開準備

ユーザーの「release add commit push」の指示を受け、印刷・PDF用の名前を揃えた0.1.20を公開対象とした。READMEの直接ダウンロードリンク、開発ガイド、告知案を0.1.20へ更新し、`docs/releases/v0.1.20.md`に変更点・導入手順・確認範囲・SHA-256を記載した。実装時の自動検査と検証済みインストーラーを引き継ぐ。以下の「未コミット・未公開」はビルド作成時点の履歴として保持する。

## 更新版0.1.20：印刷・PDF用の名前

PDFエクスポートの保存ダイアログは既存のRust処理で`file_stem + .pdf`を既定名としていた。一方、印刷に渡すHTML文書のtitleは固定の「無題」だったため、refresh時に元文書のbasenameから拡張子を除いて.pdfを付けた名前へ同期するよう変更した。例は`sample.md`→`sample.pdf`、`議事録.v2.MD`→`議事録.v2.pdf`、未保存の新規文書は`無題.pdf`。保存先の変更後も更新する。非同期の印刷画面が参照できるよう即座にタイトルを戻さず、ネイティブウィンドウのタイトルは従来どおりRustが`ファイル名 (フルパス)`で管理する。原本の保存・PDFの安全な保存処理と権限は変更しない。

型検査、Vitest 13ファイル64件、ESLint、Prettier全体チェック、Vite buildが成功。追加の命名試験は日本語・空白・複数のドット・大文字拡張子・markdown拡張子・UNC/拡張長パス・未保存・拡張子なし・ドットファイルを確認する。RustはLinux16件・Windows17件、Windows desktop/Linux coreのall-targets clippy（-D warnings）、fmt checkが成功（`.tools/validate-0.1.20.log`）。Rustの実装変更はなく、バージョンを0.1.20へ更新した。

jsdomで実際のmain.tsのrefresh関数とpdfFileNameを読み込み、通常パス・日本語/空白/複数ドット・保存先変更・未保存への切り替えでHTML titleが期待するPDF名となり、アドレス欄とネイティブタイトルへのdirty引数が保たれることを確認した（`.tools/print-name-probe-result.json`）。ネイティブタイトルのIPCは代替関数である。Windows/WebView2の印刷/PDF保存ダイアログ、Microsoft Print to PDFを含むドライバー別の既定ファイル名、実プリンターへの印刷は今回未検証。

Windows x64 GNUリリースとNSIS生成が成功（`.tools/final-build-0.1.20.log`）。7-Zipの`t`・隔離展開、NSIS識別マーカーだけを正規化したexe、WebView2Loader.dll、LICENSE、第三者通知の原本一致を確認した。現行3アセット（`index-CXqSFmnh.js`、`index-8pPc7Cnx.css`、`preview-worker-C5lvkIXX.js`）の同梱とProductName=SaruMD、ProductVersion=0.1.20を確認した。既存の大きなJSチャンク・署名なし・クロスビルド警告は継続する。

成果物：`target/verified/x86_64-pc-windows-gnu/release/bundle/nsis/SaruMD_0.1.20_x64-setup.exe`、6,311,609バイト、SHA-256 `ec4453e6221fc4246dba1dff7187cf9944f75e8ea1466c86cfe807f9d64b3ef0`。実インストール、commit/push、GitHub Releases公開は行っていない。READMEの公開ダウンロードリンクは0.1.19を維持した。

## v0.1.19公開結果

リンク先のポップアップと公開資料をコミット`3182747bbb67d5c140119d86b9b1b2e67bd14635`としてmasterへpushし、2026-11-08 07:44:25 JSTに[SaruMD v0.1.19](https://github.com/sarulab-ou/SaruMD/releases/tag/v0.1.19)を公開した。APIで`isDraft=false`、`isPrerelease=true`を確認し、公開タグの対象も同コミットと一致した。Assetsは`SaruMD_0.1.19_x64-setup.exe`（6,310,679バイト）と`SHA256SUMS.txt`で、GitHub側digestは検証済み成果物のSHA-256 `799729398c446269d25e5f12879808e6d406e1aef2d335e6334692d165f8a423`と一致した。

認証ヘッダー・Cookie・curl設定ファイルを使わず公開URLから両Assetsを取得し、`sha256sum -c SHA256SUMS.txt`でOKを確認した。公開READMEは原本とバイト一致し、リリースHTMLにもexeへの直接リンクを確認した（`.tools/public-release-0.1.19/`）。公開前のPrettier全体・Git差分チェック、7-Zip検査、同梱exe/アセット/DLL/ライセンス照合も成功した。ビルド後に実装・依存・配布物は変更していないため、以下の63件のフロントエンドテスト・Rust検査・6通りのポップアップ/11回のクリック配送試験・PNG目視確認を引き継ぐ。Windows/WebView2実アプリでのポップアップとインストーラー全体のGUI受入は未実施のままである。過去のリリースは保持した。

## v0.1.19公開準備

ユーザーの「release add commit push」の指示を受け、リンク先のポップアップを追加した0.1.19を公開対象とした。READMEの直接ダウンロードリンク、開発ガイド、告知案を0.1.19へ更新し、`docs/releases/v0.1.19.md`に変更点・導入手順・確認範囲・SHA-256を記載した。実装時の自動検査と検証済みインストーラーを引き継ぐ。以下の「未コミット・未公開」はビルド作成時点の履歴として保持する。

## 更新版0.1.19：リンク先のポップアップ

ユーザーが指定した「リンク先のURL・ファイルパスを吹き出し表示」に対応した。既存のフッター表示に加え、両ペインのリンクへマウスを約350ms重ねると、同じ検証済みリンク先をマウス付近のポップアップへ表示する。プレビューはiframeの座標を親ウィンドウへ変換し、画面内へ位置を補正する。長い参照は折り返し、最大幅/高さを制限する。textContentで表示し、pointer-events:noneでクリックや選択を遮らない。離脱・スクロール・文書変更/再描画・blur・クリック/ドラッグ・Esc・resizeでタイマーと表示を解除する。hoverによる外部通信やファイル読み込みは追加していない。

型検査、Vitest 13ファイル63件、ESLint、Prettier全体チェック、Vite buildが成功。RustはLinux16件・Windows17件、Windows desktop/Linux coreのall-targets clippy（-D warnings）、fmt checkが成功（`.tools/validate-0.1.19.log`）。Rustの実装変更はなく、製品バージョンを0.1.19へ更新した。

隔離したヘッドレスEdgeで、両ペインのHTTP URL・Markdown・JSONの6通りについて実マウス移動で吹き出しを表示し、文字列、画面内の配置、pointer-events:none、離脱後の消去と最新の保存状態への復帰を確認した。hoverだけでは外部リンク処理が呼ばれず、従来の11回のクリック配送、文字のドラッグ選択、合成clickの拒否、読み取り専用、本文・Undoの不変も成功した（`.tools/links-smoke-result.json`）。検証画面のPNGを`.tools/link-popup-smoke.png`へ保存し、JSONリンクの吹き出しとフッターの表示を目視確認した。外部起動は代替関数による配送検査であり、Windows/WebView2実アプリでのポップアップのGUI受入は今回未実施。

Windows x64 GNUリリースとNSIS生成が成功（`.tools/final-build-0.1.19.log`）。7-Zipの`t`・隔離展開、NSIS識別マーカーだけを正規化したexe、WebView2Loader.dll、LICENSE、第三者通知の原本一致を確認した。現行3アセット（`index-CBPRTvY5.js`、`index-8pPc7Cnx.css`、`preview-worker-C5lvkIXX.js`）の同梱とProductName=SaruMD、ProductVersion=0.1.19を確認した。既存の大きなJSチャンク・署名なし・クロスビルド警告は継続する。

成果物：`target/verified/x86_64-pc-windows-gnu/release/bundle/nsis/SaruMD_0.1.19_x64-setup.exe`、6,310,679バイト、SHA-256 `799729398c446269d25e5f12879808e6d406e1aef2d335e6334692d165f8a423`。実インストール、commit/push、GitHub Releases公開は行っていない。READMEの公開ダウンロードリンクは0.1.18を維持した。

## v0.1.18公開結果

リンク先のフッター表示と公開資料をコミット`73568f2182971a8f422ae548b0f2ac6191380191`としてmasterへpushし、2026-11-08 07:37:19 JSTに[SaruMD v0.1.18](https://github.com/sarulab-ou/SaruMD/releases/tag/v0.1.18)を公開した。APIで`isDraft=false`、`isPrerelease=true`を確認し、公開タグの対象も同コミットと一致した。Assetsは`SaruMD_0.1.18_x64-setup.exe`（6,309,154バイト）と`SHA256SUMS.txt`で、GitHub側digestは検証済み成果物のSHA-256 `1a03069df0f77bd33aaed058f92d8faf3770171ca9ac43ba21e6833b1868c673`と一致した。

認証ヘッダー・Cookie・curl設定ファイルを使わず公開URLから両Assetsを取得し、`sha256sum -c SHA256SUMS.txt`でOKを確認した。公開READMEは原本とバイト一致し、リリースHTMLにもexeへの直接リンクを確認した（`.tools/public-release-0.1.18/`）。公開前のPrettier全体・Git差分チェック、7-Zip検査、同梱exe/アセット/DLL/ライセンス照合も成功した。ビルド後に実装・依存・配布物は変更していないため、以下の63件のフロントエンドテスト・Rust検査・6通りのhover/11回のクリック配送試験を引き継ぐ。Windows/WebView2実アプリでのhoverとインストーラー全体のGUI受入は未実施のままである。過去のリリースは保持した。

## v0.1.18公開準備

ユーザーの「add commit push release」の指示を受け、リンク先のフッター表示を追加した0.1.18を公開対象とした。READMEの直接ダウンロードリンク、開発ガイド、告知案を0.1.18へ更新し、`docs/releases/v0.1.18.md`に変更点・導入手順・確認範囲・SHA-256を記載した。実装時の自動検査と検証済みインストーラーを引き継ぐ。以下の「未コミット・未公開」はビルド作成時点の履歴として保持する。

## 更新版0.1.18：リンク先のフッター表示

ソース・プレビューのリンクにマウスを重ねると、フッター左側へクリックと同じURL/ファイル参照を表示する。ローカルリンクでは内部の`http://tauri.localhost/#`ではなく、`linked-note.md`等のリンク先を使う。通常の保存状態・エラーは独立したDOMに保持してhover中だけ非表示にし、離した後に最新の状態を表示する。文字列はtextContentで設定し、長い値は1行省略する。ペインから離れたとき、スクロール/文書変更/再描画、ウィンドウのblurで古い表示を消す。hoverによるIPC・ファイルアクセス・外部アプリ起動はなく、クリック条件・保存・Undo・プレビューの安全性と権限は変更しない。

型検査、Vitest 13ファイル63件、ESLint、Prettier全体チェック、Vite buildが成功。RustはLinux16件・Windows17件、Windows desktop/Linux coreのall-targets clippy（-D warnings）、fmt checkが成功（`.tools/validate-0.1.18.log`）。Rustの実装変更はなく、製品バージョンを0.1.18へ更新した。

既存の隔離ヘッドレスEdge試験を拡張し、両ペインのHTTP URL・ローカルMarkdown・JSONの6通りで実マウス移動によるフッター表示を確認した。hover中に基礎の保存メッセージを変更し、ペイン外へ移動すると最新のメッセージへ戻り、hoverだけでは外部リンク処理を呼ばないことも確認した（`.tools/links-smoke-result.json`）。同じ試験で従来の11回のクリック配送、ドラッグ選択、合成clickの拒否、読み取り専用、本文・Undoの不変も成功した。外部起動は代替関数による配送検査であり、Windows/WebView2実アプリでのhoverのGUI受入は今回未実施。

Windows x64 GNUリリースとNSIS生成が成功（`.tools/final-build-0.1.18.log`）。7-Zipの`t`・隔離展開が成功し、NSIS識別マーカーだけを正規化したexe、WebView2Loader.dll、LICENSE、第三者通知がビルド原本と一致した。現行3アセット（`index-B_THYj5z.js`、`index-BMysQ4lV.css`、`preview-worker-C5lvkIXX.js`）の同梱とProductName=SaruMD、ProductVersion=0.1.18を確認した。既存の大きなJSチャンク・署名なし・クロスビルド警告は継続する。

成果物：`target/verified/x86_64-pc-windows-gnu/release/bundle/nsis/SaruMD_0.1.18_x64-setup.exe`、6,309,154バイト、SHA-256 `1a03069df0f77bd33aaed058f92d8faf3770171ca9ac43ba21e6833b1868c673`。実インストール、commit/push、GitHub Releases公開は行っていない。READMEの公開ダウンロードリンクは0.1.17を維持した。

## v0.1.17公開結果

ローカル文書リンク対応とサンプル・公開資料をコミット`6143c5209d38f121c8fefc7511b8303cea5bae08`としてmasterへpushし、2026-11-08 07:28:32 JSTに[SaruMD v0.1.17](https://github.com/sarulab-ou/SaruMD/releases/tag/v0.1.17)を公開した。APIで`isDraft=false`、`isPrerelease=true`を確認し、公開タグの対象も同コミットと一致した。Assetsは`SaruMD_0.1.17_x64-setup.exe`（6,311,127バイト）と`SHA256SUMS.txt`で、GitHub側digestは検証済み成果物のSHA-256 `5aac2dfefa0d241f4a6ec6f16df69f5192c65f209d91db9811ca35a5f66c1067`と一致した。

認証ヘッダー・Cookie・curl設定ファイルを使わず公開URLから両Assetsを取得し、`sha256sum -c SHA256SUMS.txt`でOKを確認した。公開READMEは原本とバイト一致し、リリースHTMLにもexeへの直接リンクを確認した（`.tools/public-release-0.1.17/`）。公開前のPrettier全体・Git差分チェック、7-Zip検査、同梱exe/アセット/DLL/ライセンス照合も成功した。ビルド後に実装・依存・配布物は変更していないため、以下の63件のフロントエンドテスト・Rust検査・リンクとスクロール試験・実アプリでのMarkdown/JSON確認を引き継ぐ。別マシン、PDF/Excelの実起動、インストーラー全体のGUI受入は未実施のままである。過去のリリースは保持した。

## v0.1.17公開準備

ユーザーの「Release add commit push」の指示を受け、ローカル文書リンク対応の0.1.17を公開対象とした。READMEの直接ダウンロードリンク、開発ガイド、告知案を0.1.17へ更新し、`docs/releases/v0.1.17.md`に変更点・相対リンクの使い方・導入手順・確認範囲・SHA-256を記載した。リンク確認用のサンプル3文書も公開対象に含む。実装時の自動検査・実GUI確認と検証済みインストーラーを引き継ぐ。以下の「未コミット・未公開」はビルド作成時点の履歴として保持する。

## 更新版0.1.17：ローカル文書リンク

別マシンの0.1.16でクリックできないという報告画像を確認し、`[今回の記録](latest-continuation.md)`と`[判定・根拠・統計JSON](summary.json)`が相対ファイルリンクであることを特定した。0.1.16ではプレビューの非HTTPリンクからhrefを取り除き、ソースもHTTP URLだけを装飾するため、これらは開けない実装だった。

既存の所有権確認付きリンクIPCにローカル文書の解決・振り分けを追加した。基準は呼び出し元の保存済みMarkdownの親フォルダーで、`../`、日本語・空白、URLエンコード、ドライブ名付き絶対パス、ローカルfile URLを扱う。Markdownは既存の文書管理とウィンドウ生成/復帰処理を通し、他の許可文書形式はWindowsの既定アプリへ渡す。未保存文書の相対リンク、欠落ファイル、フォルダー、実行ファイル/スクリプト/ショートカット、未知のスキーム、デバイス・ADS・リモート指定を拒否する。解決先のcanonicalパスの拡張子も検査し、既存の画像制限・sandbox/CSPとcapabilityは維持する。

rendererのローカルリンクはhrefを生成せず、エスケープした不活性なメタデータに保持する。DOMPurify後に個別検証し、表示時は`href="#"`とクリックブリッジを使う。印刷クローンからはメタデータとローカルhrefを削除する。ソースはCodeMirrorの構文木でインライン形式のリンクを識別し、ラベル・リンク先をクリックできる。プレビューは参照形式もrendererで処理する。前回から未追跡だった`docs/examples/links.md`と`linked-note.md`をサンプルとして使い、JSONサンプルも追加した。

型検査、Vitest 13ファイル63件、ESLint、Prettier全体チェック、Vite buildが成功。RustはLinux16件・Windows17件、Windows desktop/Linux coreのall-targets clippy（-D warnings）、fmt checkが成功（`.tools/validate-0.1.17.log`）。ネイティブテストは相対/絶対/file URLの同一ターゲット解決、Markdown/JSON/PDFの分類、日本語・空白・親フォルダー、既存文書の未保存テキスト保持、欠落/未保存/危険なパスとファイル種別の拒否を確認した。Unixでは許可拡張子のsymlinkがexeを指す場合の拒否も確認した。

隔離したヘッドレスEdgeにtrustedマウス入力を送り、両ペインからローカルMarkdown・JSON・日本語/空白入りリンクが正しい参照でコールバックへ渡ることを確認した。Web URLと読み取り専用の経路を合わせて11回、合成clickとドラッグ選択では起動せず、本文・Undoも不変だった（`.tools/links-smoke-result.json`）。この試験での外部起動は代替関数である。スクロール回帰試験も成功し、対応位置の差は0.515625px以下、見出し/コード/表/数式からの元位置一致、数式の印刷DOMを確認した。

生成したNSISから展開した実exe（ProductVersion=0.1.17）で`docs/examples/links.md`を起動し、Computer Useによる通常クリックを確認した。プレビューのMarkdownリンクで`linked-note.md`の別ウィンドウ（ID 8329612）が作られ、ソースの同リンクで同じウィンドウへ戻り、重複ウィンドウは作られなかった。プレビューのJSONリンクから、このPCの既定アプリであるVS Codeが起動し、対象が`docs/examples/summary.json`であることをUIのファイルパスとJSONモードで確認した。リンク元は保存済みのままだった。実GUIでの未保存ターゲット保持、PDF/Excelの既定アプリ起動、ユーザーの別マシンでの再確認は未実施。

Windows x64 GNUリリースとNSIS生成が成功（`.tools/final-build-0.1.17.log`）。7-Zipの`t`と隔離展開、NSIS識別マーカーだけを正規化したexe、WebView2Loader.dll、LICENSE、第三者通知の原本一致を確認した。現行3アセット（`index-aZCLh_bM.js`、`index-CNEXjZ5q.css`、`preview-worker-C5lvkIXX.js`）の同梱、ProductName=SaruMD、ProductVersion=0.1.17も確認した。既存の大きなJSチャンク・署名なし・クロスビルド警告は継続する。

成果物：`target/verified/x86_64-pc-windows-gnu/release/bundle/nsis/SaruMD_0.1.17_x64-setup.exe`、6,311,127バイト、SHA-256 `5aac2dfefa0d241f4a6ec6f16df69f5192c65f209d91db9811ca35a5f66c1067`。インストーラーによる更新、commit/push、GitHub Releasesの公開は行っていない。READMEの公開版ダウンロードリンクは0.1.16を維持した。

## v0.1.16公開結果

ヘルプ・バージョン情報と公開資料をコミット`2ae68ca6c4d9b80bb0983f9535d8654d3ba407ac`としてmasterへpushし、2026-11-08 00:09:18 JSTに[SaruMD v0.1.16](https://github.com/sarulab-ou/SaruMD/releases/tag/v0.1.16)を公開した。APIで`isDraft=false`、`isPrerelease=true`を確認し、公開タグの対象も同コミットと一致した。Assetsは`SaruMD_0.1.16_x64-setup.exe`（6,313,815バイト）と`SHA256SUMS.txt`で、GitHub側digestはビルド済み成果物のSHA-256 `fab084704e840d50373f3b6eb117a8c9ea40aee37ffbdea1ac80ae05f3a03454`と一致した。

認証ヘッダー・Cookie・curl設定ファイルを使わず公開URLから両Assetsを取得し、`sha256sum -c SHA256SUMS.txt`でOKを確認した。公開READMEはローカル原本とバイト一致し、リリースHTMLにもexeの直接ダウンロードリンクを確認した（`.tools/public-release-0.1.16/`）。公開前のPrettier全体・Git差分チェック、インストーラーの7-Zip検査も成功した。実装時のテスト・Rust検査と同梱exe/アセット/DLL/ライセンス照合を引き継ぎ、ビルド後に実装・依存・配布物は変更していない。ヘルプの実GUI受入は未実施のままである。過去のリリースは保持し、リンク確認用の未追跡サンプル2文書は公開対象に含めなかった。

## v0.1.16公開準備

ユーザーの「Release add commit push」の指示を受け、上記のヘルプ・バージョン情報を追加した0.1.16を公開対象とした。READMEの直接ダウンロードリンク、開発ガイド、告知案を0.1.16へ更新し、`docs/releases/v0.1.16.md`に変更点・導入手順・確認範囲・SHA-256を記載した。実装時の検査とビルド済みインストーラーを引き継ぐ。前回のリンク確認用サンプル2文書は未追跡のまま保持し、今回のコミット・リリースには含めない。以下の「未コミット・未公開」はビルド作成時点の履歴として保持する。

## 更新版0.1.16：ヘルプとバージョン情報

メニューバーに「ヘルプ (H)」と、その配下に「バージョン情報」を追加した。Alt+Hと既存のメニュー間の矢印移動を利用でき、プレビューiframeからもAlt+Hを転送する。バージョン情報はTauriの`getVersion()`で実行中のアプリから取得し、SaruMD・バージョン番号・MITライセンスを既存の確認ダイアログに表示する。バージョン取得中に別のモーダルや排他的処理が始まった場合は重ねて表示しない。文書ウィンドウのcapabilityには読み取り用の`core:app:allow-version`だけを追加した。

型検査、Vitest 13ファイル60件、ESLint、Prettier全体チェック、Vite buildが成功。RustのLinux14件・Windows15件、all-targets clippy（Windows desktop/Linux core、-D warnings）、fmt checkも成功（`.tools/validate-0.1.16.log`）。追加のjsdom確認で現在のHTML・menu.ts・dialog.ts・main.tsのHelp登録とAbout処理を読み込み、Alt+HでAboutにフォーカスし、正しいタイトル・バージョン・OKボタンを表示して終了することを確認した（`.tools/about-probe-result.json`）。jsdomには`showModal()`がないため、この確認では同APIと`getVersion()`を代替した。Windows/WebView2実ウィンドウでのGUI受入と実APIからのバージョン取得は今回未実施。

Windows x64 GNUリリースとNSIS生成が成功（`.tools/final-build-0.1.16.log`）。7-Zipの`t`・隔離展開が成功し、NSIS識別マーカーだけを正規化したexe、WebView2Loader.dll、LICENSE、第三者通知がビルド原本と一致した。現行3アセット（`index-Bn0tQyoS.js`、`index-XkLCYC2-.css`、`preview-worker-BjJGxgIi.js`）の同梱とProductName=SaruMD、ProductVersion=0.1.16も確認した。既存の大きなJSチャンク・署名なし・クロスビルド警告は継続。

成果物：`target/verified/x86_64-pc-windows-gnu/release/bundle/nsis/SaruMD_0.1.16_x64-setup.exe`、6,313,815バイト、SHA-256 `fab084704e840d50373f3b6eb117a8c9ea40aee37ffbdea1ac80ae05f3a03454`。インストール、commit/push、GitHub Releases更新は行っていない。READMEの公開ダウンロードリンクは0.1.15を維持した。前回作成したリンク確認用のサンプル2文書はそのまま保持した。

## v0.1.15公開結果

URLクリック対応・アドレス欄の見出し削除と資料をコミット`7d060716aef35a32361ba5943d6b9997c016550f`としてmasterへpushし、2026-11-07 23:04:20 JSTに[SaruMD v0.1.15](https://github.com/sarulab-ou/SaruMD/releases/tag/v0.1.15)を公開した。APIで`isDraft=false`、`isPrerelease=true`、タグ対象が同コミットであることを確認した。Assetsは`SaruMD_0.1.15_x64-setup.exe`（6,312,949バイト）と`SHA256SUMS.txt`で、GitHub側digestは下記のビルド済み成果物のSHA-256と一致した。

認証ヘッダー・Cookie・curl設定ファイルを使わずに公開URLから両Assetsを取得し、`sha256sum -c SHA256SUMS.txt`でOKを確認した。masterの公開READMEは原本とバイト一致し、リリースHTMLにもインストーラーへの直接リンクを確認した。取得結果は`.tools/public-release-0.1.15/`へ保存した。資料更新後のPrettier全体チェック、Git差分チェック、インストーラーの7-Zip検査と同梱exe/アセット/DLL/ライセンス照合も成功した。ビルド後にコード・依存・配布物は変更していないため、実装時の60件のテスト・Rust・リンククリック・スクロール試験の記録を引き継ぐ。過去のタグ・配布物は保持した。

## v0.1.15公開準備

ユーザーから「Release add commit push」の指示を受け、検証済みの0.1.15を公開対象とした。READMEの冒頭・ダウンロード節、開発ガイド、告知案を0.1.15へ更新し、`docs/releases/v0.1.15.md`に直接ダウンロードリンク・変更点・確認範囲をまとめた。未公開だった0.1.14の見出し削除も含む。以下の「未コミット・未公開」は各ビルド作成時点の履歴として保持する。

## 更新版0.1.15：ソースとプレビューのURLクリック

ソース側はリンククリック処理がなかったため、CodeMirrorの可視範囲に安全なURLマークを付け、通常クリックで既存の所有権確認付き`open_external_link`へ渡すようにした。プレビューには既存のa要素の処理があったが、コード内などのプレーンテキストURLも対象になるよう、サニタイズ後に安全なDOMプロパティでリンク化する処理を追加した。HTTP/HTTPSとwww形式を扱い、句読点・Markdownの対応しない閉じ括弧を除いて渡す。既存のリンク先とMathMLは変更しない。

両ペインのクリックはtrusted・左ボタン・修飾キーなし・複数クリックではない・範囲選択なしに限定し、合成イベントやドラッグ選択での外部起動を避ける。文書・Undoを変えず、読み取り専用でも開く。RustのURL再検証とopener、文書所有権、既存の権限・画像制限・sandbox/CSPは維持する。未コミットの0.1.14のラベル削除を含む。

型検査、Vitest 13ファイル60件、ESLint、Prettier全体チェック、Vite buildが成功。新しい4件はURL範囲（括弧・句読点・クエリ・fragment）、危険URLの拒否、リンク化後の可視テキスト不変、既存リンクの保持、クリック条件、ソースの編集/再読み込み後の装飾とUndo不変を確認する。RustのLinux14件・Windows15件、all-targets clippy（Windows desktop/Linux core、-D warnings）、fmt checkも成功（`.tools/validate-0.1.15.log`）。

`node scripts/test-links.mjs`の隔離ヘッドレスEdgeでCDPのtrustedマウス入力を送り、ソースURL・プレビューのリンク・プレビューのコード内URL・読み取り専用ソースの計4回が正しいURLでコールバックへ渡ることを確認した。合成click、両ペインのドラッグ選択では起動せず、本文・Undoも変わらなかった。結果は`.tools/links-smoke-result.json`。外部ブラウザの起動はモックに置き換えた配送試験であり、OSの既定ブラウザ/WebView2実アプリでのGUI受入は未実施。`node scripts/test-scroll.mjs`もPASSで、スクロールのずれは0.515625px以下、見出し・コード・表・数式クリックの元位置一致、数式の印刷DOMを確認した。

Windows x64 GNUリリースとNSIS生成が成功（`.tools/final-build-0.1.15.log`）。7-Zipの`t`・隔離展開が成功し、NSIS標準識別マーカーだけを正規化したexe、WebView2Loader.dll、LICENSE、第三者通知がビルド原本と一致した。現行3アセット（`index-DfaLbUjM.js`、`index-XkLCYC2-.css`、`preview-worker-BjJGxgIi.js`）の同梱とProductName=SaruMD、ProductVersion=0.1.15を確認した。既存の大きなJSチャンク・署名なし・クロスビルド警告は継続。

成果物：`target/verified/x86_64-pc-windows-gnu/release/bundle/nsis/SaruMD_0.1.15_x64-setup.exe`、6,312,949バイト、SHA-256 `bf9e9b3f02d765af659e8940071fb718ca0682d461418687f08670a61d2456ae`。実インストール、commit/push、GitHub Releases更新は行っていない。

## 更新版0.1.14：アドレス欄の見出しを削除

アドレスバー左側の可視label「アドレス」を削除し、パス欄だけの表示にした。inputのaria-label・Alt+D・読み取り専用・コピー機能は維持する。型検査、Vitest 12ファイル56件、ESLint、Prettier全体チェック、Vite buildが成功。RustのLinux14件・Windows15件、Windows desktop/Linux coreのall-targets clippy（-D warnings）、fmt checkも成功（`.tools/validate-0.1.14.log`）。実ウィンドウのGUI受入は今回未実施。

Windows x64 GNUリリースとNSIS生成が成功（`.tools/final-build-0.1.14.log`）。7-Zipの`t`と隔離展開が成功し、NSIS標準識別マーカーだけを正規化したexe、現行UIアセット、WebView2Loader.dll、LICENSEと第三者通知が原本と一致した。ProductName=SaruMD、ProductVersion=0.1.14も確認。成果物は`target/verified/x86_64-pc-windows-gnu/release/bundle/nsis/SaruMD_0.1.14_x64-setup.exe`、6,313,379バイト、SHA-256 `6ef5f914b64a02a7a61883a8c941157904323c7ca2adbb5150a27faf003db15c`。既存の署名なし・クロスビルド・大きなJSチャンク警告は継続。実インストール、commit/push、Releases公開は行っていない。

## v0.1.13公開結果

アドレスバー・Alt+Dと公開資料をコミット`62b6d0fe8e3a6be238e80356203037476602eec2`としてmasterへpushし、2026-10-31 16:40:19 JSTに[SaruMD v0.1.13](https://github.com/sarulab-ou/SaruMD/releases/tag/v0.1.13)を公開した。APIで`isDraft=false`、`isPrerelease=true`、タグ対象が同コミットであることを確認。Assetsの`SaruMD_0.1.13_x64-setup.exe`は6,312,347バイトで、GitHub側digestも以下のAlt+D対応版のSHA-256と一致した。`SHA256SUMS.txt`も添付した。

公開URLから認証ヘッダー・Cookie・curl設定ファイルを使わずに両Assetsを取得し、`sha256sum -c SHA256SUMS.txt`でOKを確認した。公開READMEは現在の原本とバイト一致し、リリースHTMLにも冒頭のインストーラー直接リンクを確認した。取得結果は`.tools/public-release-0.1.13/`へ保存した。公開直前の型検査、Vitest 12ファイル56件、ESLint、Prettier全体チェックも成功。ビルド後にコード・依存・配布物は変更していないため、既存のRust・DOM・実起動・配布物照合の記録を引き継ぐ。旧リリースのタグ・配布物は保持した。

## v0.1.13公開準備

ユーザーの依頼でAlt+D対応のビルド済みexeを実デスクトップへ起動し、ProductName=SaruMD、ProductVersion=0.1.13、PID 11348の「無題」ウィンドウを確認した。その後「Release add commit push」の指示を受け、README・開発ガイド・告知案を公開用の0.1.13へ更新した。README冒頭とリリースノート冒頭にはインストーラーへの直接リンクを掲載する。以下の「未コミット・未公開」は各ビルドの作成時点の履歴である。

## 0.1.13の追記：Alt+Dでアドレスバーへ移動・全選択

Alt+Dでメニューを閉じ、アドレス欄にフォーカスして表示中のパスを全選択する処理を追加した。プレビューiframeからも既存のキー転送により動作する。空欄の新規文書、IME変換中・確認ダイアログ・排他的処理の保護を維持し、Ctrl/Shift/Metaを伴う組み合わせは対象にしない。inputのaria-keyshortcutsとツールチップ、READMEのショートカット表、手動受入手順も更新した。

型検査、Vitest 12ファイル56件、ESLint、Prettier全体チェック、Vite buildが成功。RustのLinux14件・Windows15件、clippy（Windows desktop/Linux core、all-targets、-D warnings）、fmt checkも成功（`.tools/validate-address-shortcut-0.1.13.log`）。追加のDOM確認では現在のmain.tsのkeydownコールバック、menu.ts、preview.tsのiframeキー転送を読み込んで実行し、通常文書・iframe・開いたメニューの3経路でinputがactiveElementとなり、selectionStart=0、selectionEnd=パス長となることを確認した。余分な修飾キー・IME・モーダルでは移動せず、空パスと大文字Dでも安全に選択できた。結果は`.tools/address-shortcut-probe-result.json`。これはjsdomと状態の代替値による確認であり、Windows/WebView2での実AltキーやクリップボードのGUI受入は未実施。

同じ未公開バージョン0.1.13を再ビルドし、`.tools/final-build-address-shortcut-0.1.13.log`でNSIS生成の成功を確認した。7-Zipの`t`・隔離展開が成功し、NSIS標準マーカーだけを正規化したexe、WebView2Loader.dll・LICENSE・第三者通知がビルド原本と一致した。現行3アセット（`index-CzDAZlA5.css`、`index-DmSTWvYf.js`、`preview-worker-BjJGxgIi.js`）の同梱も確認した。

最新成果物：`target/verified/x86_64-pc-windows-gnu/release/bundle/nsis/SaruMD_0.1.13_x64-setup.exe`、6,312,347バイト、SHA-256 `28756cae7fa8a13851b5f84994aee756d3cbdff4d8395d9c72091235e94f7d56`。以下の初回0.1.13のハッシュはAlt+D追加前の履歴であり、再生成した現在の配布物には適用しない。実インストール、commit/push、GitHub Releases更新は行っていない。

## 更新版0.1.13：編集中ファイルのアドレスバー

メニューの下へ、現在のフルパスを選択・コピーできる読み取り専用inputを追加した。新規文書は空欄と「未保存の文書」のplaceholderを表示する。DocumentStateのpathをrefresh時に同期するため、初期読み込み・新規保存・名前を付けて保存の成功後は現在のパスが反映され、キャンセル/失敗では元のパスを維持する。表示用に`\\?\`を除去し、UNCも通常の`\\server\share`表記に整える。実際のI/O用のパス、文書内容、保存方法と権限は変更しない。

同じパスではinputのvalueを再設定しないため、本文の編集時にパスの選択・横スクロールをリセットしない。長いパス用にinputと親要素のmin-widthを0にして、ペインを画面外へ押し出さないようにした。印刷では既存の`#app`非表示規則が適用され、本文だけを出力する。受入手順をmanual-tests.mdへ追加した。

型検査、Vitest 12ファイル56件、ESLint、Prettier全体チェック、Vite buildが成功。RustのLinux14件・Windows15件、Windows desktop/Linux coreのall-targets clippy（-D warnings）、fmt check、metadataも成功（`.tools/validate-0.1.13.log`）。既存の大きなJSチャンク警告は継続。Tauri実ウィンドウでのアドレス欄の選択・コピー、保存ダイアログ経由の更新、UNC実共有のGUI受入は今回未実施であり、成功済みとは扱わない。

Windows x64 GNUリリースとNSIS生成が成功し、`.tools/final-build-0.1.13.log`で`Finished 1 bundle`を確認した。7-Zipの`t`と隔離展開が成功。梱包exeはNSIS標準識別マーカーNSS/UNKだけを正規化してビルドexeと一致し、WebView2Loader.dll・LICENSE・第三者通知も一致した。exe内に現在の3アセット（`index-CzDAZlA5.css`、`index-DXzBj5b1.js`、`preview-worker-BjJGxgIi.js`）を確認し、ProductName=SaruMD、ProductVersion=0.1.13を照合した。署名なし・クロスビルドの既存警告は継続。

成果物：`target/verified/x86_64-pc-windows-gnu/release/bundle/nsis/SaruMD_0.1.13_x64-setup.exe`、6,312,123バイト、SHA-256 `64f6e834c4e22ccb326884f2991ab7e0fde9582297c32796da44fc45fe3d9b07`。インストール・commit/push・GitHub Releasesの更新は実行していない。公開済み0.1.12へのREADMEダウンロードリンクは維持した。

## v0.1.12公開結果

実装・公開資料をコミット`387b7f03fdc3a378141c1f5591246aa1e01e1e8d`としてmasterへpushし、2026-10-29 12:33:05 JSTに[SaruMD v0.1.12](https://github.com/sarulab-ou/SaruMD/releases/tag/v0.1.12)を公開した。APIで`isDraft=false`、`isPrerelease=true`、タグ対象が同コミットであることを確認した。Assetsは`SaruMD_0.1.12_x64-setup.exe`（6,312,241バイト）と`SHA256SUMS.txt`で、GitHub側digestは下記の検証済みインストーラーのSHA-256と一致する。

公開URLから認証ヘッダー・Cookie・curl設定ファイルを使わずに両Assetsを再取得し、`sha256sum -c SHA256SUMS.txt`でOKを確認した。masterの公開READMEも現在の原本とバイト一致し、リリースHTMLを取得できることを確認。取得結果は`.tools/public-release-0.1.12/`へ保存した。公開直前の型検査、Vitest 12ファイル56件、ESLint、Prettier全体チェックも成功した。コード・依存・配布物はビルド後に変更していないため、既存のRust・実起動・関連付け・配布物照合の確認を引き継ぐ。v0.1.8とv0.1.11のタグ・配布物は保持した。

## v0.1.12公開準備

生成済みの`SaruMD.exe`をユーザーの依頼で起動し、ProductName=SaruMD、ProductVersion=0.1.12を照合した。追加起動後も既存PID 29416の「無題」ウィンドウが存在することを確認。ユーザーから「OKです。release add commit push」と公開指示を受けた。README・開発ガイド・告知案のダウンロード先を0.1.12へ更新し、`docs/releases/v0.1.12.md`へ変更点・旧版からの切り替え・確認範囲をまとめた。以下の更新版0.1.12節の「未コミット・未公開」は、生成時点の記録として保持する。

## 更新版0.1.12：SaruMDへの名称変更と同一文書の再オープン

製品名・Windows実行ファイルをSaruMD / `SaruMD.exe`へ変更し、NSIS・関連付け・エラー表示・README・開発ガイド・告知案・サンプル・ライセンス通知の現在名を揃えた。既存のタグ、公開済みWinMDの配布物、過去の検証記録と提供PNGは保持した。アプリ識別子`jp.winmd.editor`、内部Rustパッケージ、DOM属性名は互換性のため維持する。旧版WinMDからの切り替え手順をREADMEへ記載し、SaruMDのProgID/Capabilitiesを専用に登録する。旧WinMDの登録とUserChoiceは自動変更しない。

既存文書を開く場合は、元のDocumentsの所有判定を使い、show→unminimize→set_focusで既存ウィンドウを表示・復元する。既存ウィンドウが消失した場合も無言で成功させずエラーにする。Rustの既存回帰試験へ、再オープン/hard linkが文書数・未保存テキスト・保存済みテキストを変えない検証を追加した。

型検査、Vitest 12ファイル56件、ESLint、Prettier全体チェック、Vite buildが成功。RustはLinux14件・Windows15件、Windows desktop/Linux coreのall-targets clippy（-D warnings）、fmt check、metadataが成功（`.tools/validate-0.1.12.log`）。502パッケージのライセンス通知を再生成。`scripts/test-associations.ps1`で実NSIS行を隔離HKCUへコンパイル・実行し、空白/日本語パスの6つのcommand/icon値とUserChoice不変を確認した。

Windows x64 GNUリリースとNSIS生成が成功（`.tools/final-build-0.1.12.log`）。初回は前日に失敗したサンドボックス試験プロセス（エラー通知のみ）がWebView2Loader.dllを保持していたためPermission deniedとなった。その試験プロセスだけを終了して再実行し、`Finished 1 bundle`を確認した。製品exeのProductNameはSaruMD、FileVersion/ProductVersionは0.1.12。7-Zipの`t`と隔離展開が成功し、`SaruMD.exe`はNSIS標準識別マーカーNSS/UNKだけを正規化してビルドexeと一致。現行UIの3アセット、WebView2Loader.dll、LICENSE、第三者通知を照合した。梱包に旧`winmd.exe`はない。既存のチャンクサイズ・GNUクロスビルド・署名なし警告は継続。

成果物：`target/verified/x86_64-pc-windows-gnu/release/bundle/nsis/SaruMD_0.1.12_x64-setup.exe`、6,312,241バイト、SHA-256 `477e20517854af1ef92f56297dbda10cb7a6d8b8018ee908bd18476ccb080404`。

実Windowsデスクトップで試験用の日本語/空白パスを起動した。同じ相対パスの追加起動は終了コード0で既存プロセス・同じウィンドウID 529750を保持した。hard linkの最初の試行は追加プロセスが15秒以内に終了せず、その時点で元プロセスも消失していたため合格に含めない。その後、起動中のPID 29416を開始前後で照合して元パスを再度開く試験を行い、追加プロセスは終了コード0、PID 29416とhard link文書のウィンドウID 2893484が変わらず、1プロセス・1ウィンドウを確認した。画面取得は`Computer Use was not approved to use sarumd`で拒否されたため、最小化/非表示からの復元とOSの前面フォーカスのGUI受入は未実施。試験文書だけを開いたままとし、ユーザーの実文書を変更していない。

ユーザーの依頼によりGitHubリポジトリを`https://github.com/sarulab-ou/SaruMD`へ改名し、originも同URLの.gitへ更新した。APIで名前とPUBLICを確認し、認証なしで新URLを取得、旧`/winmd` URLが新URLへ転送されること、v0.1.11の公開リリースが維持されることも確認した。ローカルの作業フォルダー名は維持。コードのcommit/push、0.1.12のReleases公開、実インストール/アンインストールは実行していない。

## v0.1.11公開結果

実装・資料をコミット`445d07fb78bb98dbbff37798ce998accb085d7c2`としてmasterへpushし、2026-10-28 17:00:51 JSTに[v0.1.11](https://github.com/sarulab-ou/winmd/releases/tag/v0.1.11)を公開した。GitHub APIで`isDraft=false`、`isPrerelease=true`、タグの対象が同コミットであることを確認。Assetsのインストーラーは6,309,487バイトで、GitHub側のdigestが下記のローカルSHA-256と一致した。`SHA256SUMS.txt`も添付した。

認証ヘッダー・Cookie・curl設定ファイルを使わずに公開URLからインストーラーとチェックサムを再取得し、`sha256sum -c SHA256SUMS.txt`でOKとなった。masterの公開READMEも現在の原本とバイト一致し、リリースHTMLが取得できることを確認。取得結果は`.tools/public-release-0.1.11/`へ保存した。公開直前に型検査、Vitest 12ファイル56件、ESLintとPrettier全体チェックを再確認し、成功した。コード・依存・配布物はビルド完了後に変更しておらず、既存のRust・PDF・配布物照合の記録を引き継ぐ。v0.1.8のタグと配布物は変更していない。

## v0.1.11の実ウィンドウ確認・公開準備

Windowsデスクトップでビルド済みのv0.1.11を直接起動し、新規文書へ日本語とTeXのサンプルを入力した。起動プロセスのパスを`target/verified/x86_64-pc-windows-gnu/release/winmd.exe`と照合し、実画面で分数・根号・総和・積分・行列・alignedの表示を確認した。ユーザーから「OKです」と動作確認を受け、release/add/commit/pushの依頼を受けた。先頭へ戻す操作時にEscで操作が停止したため、その移動は完了と扱わない。試験文書は未保存で開いたままとし、実ユーザー文書は変更していない。実プリンター、インストーラーの対話受入、GUI全体の試験は引き続き未完了。

公開対象は検証済みの0.1.11インストーラー（下記ハッシュ）と`SHA256SUMS.txt`。READMEのダウンロード先・開発ガイド・告知案を0.1.11へ更新し、`docs/releases/v0.1.11.md`に変更点・確認範囲をまとめた。公開済みv0.1.8のタグと配布物は保持する。以下の各節の「未公開・未コミット」は、各更新版を作成した時点の記録である。

## 更新版0.1.11：TeX数式表示

`$...$`のインライン数式と`$$...$$`の独立/複数行数式に対応した。KaTeX 0.19.1でMathMLをWorker生成し、HTML用/MathML用の2段階のDOMPurifyを通して表示する。通常のコード・エスケープしたドル・生HTMLは数式として解釈しない。TeXの外部通信/HTML拡張はtrust=falseで無効にし、式長・個数・生成量・展開回数・指定サイズを制限した。エラーは元式を保持して表示し、本文全体の変換を止めない。前の未コミットのクリック移動も引き継いだ。

型検査、Vitest 12ファイル56件、ESLintが成功。MathMLの名前空間/分数/根号/行列、インライン/複数行、空白・エスケープ・コード除外・不正構文・再帰マクロ・個数/式長の上限・TeXからのURL/画像/HTML/CSS拒否・印刷DOM・数式の元位置を確認。実描画試験もPASSで、4数式、上下に積まれた分数（間隔9.265625 px）と2行の行列を確認し、数式クリックがソース位置31と一致した。既存の双方向スクロールと見出し/コード/表クリックも成功した。

実描画の印刷DOMから`.tools/math-print.html`を出力し、非表示のWebView2プローブで製品のPDF生成関数を実行した。終了コード0、`PASS: native WebView2 PDF: 39800 bytes`を確認。`.tools/math-print-0.1.11.pdf`はA4・1ページで、末尾`MATH_PRINT_END`を含むことを確認し、全ページをPNGへ描画して目視した。文中の上付き/分数、独立した総和・分数・行列の文字・記号・罫線が表示され、重なりや欠落はなかった。終了時の既知のWebView2 unregister class 1412メッセージは出たが、PDF生成とプロセス終了は成功した。

RustのLinux14件・Windows15件、all-targets clippy（Windows desktop/Linux core、-D warnings）、fmt checkとPDFプローブのビルドが成功（`.tools/validate-0.1.11.log`、`.tools/build-math-print-probe.log`）。新しいnpm依存KaTeXとcommanderを含む502パッケージの第三者通知を再生成した。数式フォントはOSフォントを使い、新しいフォントファイルは同梱しない。

Prettier全体チェック、Vite build、Windows x64 GNUリリースとNSIS生成が成功（`.tools/final-build-0.1.11.log`）。7-Zipの`t`と隔離展開が成功し、展開exeは標準NSIS識別マーカーを正規化してビルドexeと一致した。WebView2Loader.dll・LICENSE・第三者通知も一致。現在の3アセット（`index-B1Wlxx9u.css`、`index-BHHEUHe1.js`、`preview-worker-BjJGxgIi.js`）の同梱と、FileVersion/ProductVersionが0.1.11であることを確認した。既存のチャンクサイズ・署名なし・クロスビルド警告は継続。

成果物：`target/verified/x86_64-pc-windows-gnu/release/bundle/nsis/WinMD_0.1.11_x64-setup.exe`、6,309,487バイト、SHA-256 `4b5351c626627718bbc30123a5da1ffd822a590e7e5521022edae46aa230179b`。

最終アプリの手動操作・実プリンター・インストーラーの対話受入は今回未実施。PDF保存ダイアログを含めた受入全体の完了とは扱わない。既存インストールの置き換え、commit/push、0.1.11のGitHubリリース公開は行っていない。

## 更新版0.1.10：プレビューのクリック位置からソースへ移動

プレビューの文字を通常クリックすると、左側の対応する文字へカーソルを移し、編集領域にフォーカスして表示位置を調整する機能を追加した。現在の描画元テキストと一致する場合だけ位置を採用する。太字などの繰り返し、コードフェンスの言語指定、引用の接頭辞、表の行/列を考慮し、一意の対応が見つからない書式はブロック先頭へ移動する。リンク・範囲選択・修飾付き/複数クリック・変換待ち・IME・モーダル・PDF準備中は移動しない。文書内容とUndo履歴を変えず、読み取り専用でもカーソル移動は可能とした。

型検査、Vitest 11ファイル47件、ESLintが成功。位置照合5件、文書/Undoを変更しない移動1件、選択・リンク・修飾キー・古いスナップショットを尊重する制御1件を追加。既存の位置付きプレビュー、印刷時のマーカー除去、1万行試験なども成功した。RustのLinux14件・Windows15件、all-targets clippy（Windows desktop/Linux core、-D warnings）、fmt checkが成功（`.tools/validate-0.1.10.log`）。依存ライブラリは増やしていない。

既存のヘッドレスEdge試験を拡張し、実際のDOM文字の描画座標をクリックした場合のソースUTF-16位置を確認した。見出し5350、コード5854、表セル5827で、期待値と実際のカーソル位置が完全一致し、本文の不変とフォーカスも確認した。既存の双方向スクロール・リサイズ・遅延画像・逆流防止もPASS。結果は`.tools/scroll-smoke-result.json`、手順は`node scripts/test-scroll.mjs`。Tauri最終アプリでの手動クリック・ドラッグ/コピー・IMEのGUI受入は今回未実施。

TeX数式は既存のコード/依存を確認し、数式レンダラー未実装であることを確認した。今回も`$...$`や`$$...$$`の数式描画は追加せず、READMEへ未対応の説明を追記した。

Vite build、Windows x64 GNUリリース、NSIS生成が成功（`.tools/final-build-0.1.10.log`）。7-Zipの`t`と隔離展開が成功し、exeは標準NSIS識別マーカーを正規化してビルドexeと一致、WebView2Loader.dll・LICENSE・第三者通知も一致した。現在のフロントエンド3アセットをexe内で照合し、FileVersion/ProductVersionが0.1.10であることを確認した。既存のチャンクサイズ・署名なし・クロスビルド警告は継続。

成果物：`target/verified/x86_64-pc-windows-gnu/release/bundle/nsis/WinMD_0.1.10_x64-setup.exe`、6,247,041バイト、SHA-256 `84d70218ee3fc0a05661d23a552cfcc6d88abd0f408d2be7231fa99a841401eb`。既存インストールの置き換え、commit/push、0.1.10のGitHubリリース公開は行っていない。

## 更新版0.1.9：左右のスクロール連動

左右どちらの操作でも追従するスクロール連動を実装した。Markdownの生成ブロックの元行と、CodeMirror/プレビューの実際の高さを対応付け、間を補間する。幅変更・画像読み込み後の位置保持、追従の逆流防止、古いプレビューでの追従停止を追加した。文書端はスクロール可能範囲に制限し、段落・引用・コード内部などは補間とする。HTMLエスケープ、DOMPurify、iframe sandbox/CSPを維持し、行番号マーカーは印刷前に除去する。

型検査、Vitest 10ファイル40件、ESLint、Vite buildが成功。新しい8件の試験は元行の対応・不正HTML/マーカー・異なる高さの補間・双方向/ループ抑止・先頭/末尾・古いプレビュー・高さ再計測・リサイズ・iframe外側のスクロールバー入力などを確認した。既存の1万行試験も実際のWorkerと同じ位置付きMarkdown変換へ切り替えた。Linux14件・Windows15件のRust test、Windows desktop/Linux coreのall-targets clippy（-D warnings）、fmt checkが成功（`.tools/validate-0.1.9.log`）。既存のViteチャンクサイズ警告は継続。

`node scripts/test-scroll.mjs`で、40セクションの日本語・折り返し・リスト・表・コード・遅延PNGを含むfixtureを既存Edgeの隔離プロファイルで実行し、PASSとなった。アプリと同じCodeMirror・Preview・Worker・sandbox iframe・スクロール制御を使用。実描画での対応見出しのずれは、左→右0.734375 px、右→左0.484375 px、幅変更後0.53125 px、遅延画像の読み込み後0.65625 px、待機後0.65625 pxで、確認したケースでは1 px未満だった。結果は`.tools/scroll-smoke-result.json`、再実行可能なfixtureは`tests/browser/scroll-sync.*`、実行スクリプトは`scripts/test-scroll.mjs`にある。

検証中に単純な論理行内補間で折り返しとのずれ、追従先の再計測が操作元を奪う逆流、幅変更で物理scrollTopだけを保持するずれを検出した。両側の対応ブロックの実ピクセル間を補間し、入力により操作元を選び、レイアウト変更では共通の文書位置を保持する方式へ修正して再検証した。初期の一時サーバーは検証用ブラウザのプロファイルを監視して停止したため、正式な検証スクリプトではファイル監視を止め、実時間で結果を回収する。

これはヘッドレスEdgeでの描画試験であり、Tauri最終アプリの実ホイール・トラックパッド・スクロールバー・IME・PDFダイアログの受入を完了したとは扱わない。手順はmanual-tests.mdへ追加した。0.1.8の公開済みリリース・タグ・インストーラーは変更せず、0.1.9をローカル更新版として用意する。

Windows x64 GNUリリース・NSIS生成が成功し、`.tools/final-build-0.1.9.log`で`Finished 1 bundle`を確認した。7-Zipの`t`と隔離展開に成功。展開exeはNSISの標準NSS/UNK識別マーカーだけを正規化してビルドexeと一致し、WebView2Loader.dll・LICENSE・第三者ライセンス通知も一致した。現在のdistの3アセット名（`index-B1Wlxx9u.css`、`index-Ce5ODZZp.js`、`preview-worker-C2-P0i1N.js`）がexeに含まれることを確認し、最新フロントエンドの同梱を検証した。署名なしGNUクロスビルドの既存警告は継続。

成果物：`target/verified/x86_64-pc-windows-gnu/release/bundle/nsis/WinMD_0.1.9_x64-setup.exe`、6,244,288バイト、SHA-256 `952dea46f455e25b44ef149baa59d8cb19249668d1a8269e6bbc532dc339370c`。インストール済みアプリの置き換え、commit/push、GitHubへの0.1.9リリース公開は行っていない。

## スクリーンショットのPNG差し替え・READMEの日本語一本化

ユーザー提供の`editor-ja.png`を`docs/screenshots/editor-ja.png`へ加工せずコピーした。PillowでPNG形式・1477×1039ピクセル・149,817バイトを確認し、原本とコピーのSHA-256が`5459f1515f08827b62f6d68efa8a2b3e11610bc7aabfd4f1da92959bf0c99257`で一致した。JPEGからの変換や撮り直しはしていない。

README.mdを日本語へ統一し、宣伝的な冒頭の一文と言語切り替えを削除。独立したREADME.ja.mdは削除し、開発ガイドの参照先をREADME.mdへ変更した。READMEと日本語の告知案には提供PNGを1枚掲載し、従来のJPEG3枚とそれらへのリンク・英語の告知案を整理した。過去の検証記録と公開済みv0.1.8タグの内容は履歴として維持する。

Prettier全体チェックに成功し、READMEとdocs配下のMarkdown全11ファイルに含まれるローカルリンク/画像29件がすべて存在することを確認した。リリースノート末尾の使い方リンクは現在のREADMEへ変更し、古いJPEGを参照するタグ内READMEへの案内を外した。アプリコードと配布インストーラーは変更していないため、アプリのテスト・再ビルドは繰り返していない。

## v0.1.8公開結果

ユーザーの明示的な依頼により、`sarulab-ou/winmd`をPUBLICへ変更し、[v0.1.8](https://github.com/sarulab-ou/winmd/releases/tag/v0.1.8)を2026-10-28 09:49:29 JSTに公開した。GitHub APIで`visibility=PUBLIC`、`isDraft=false`、`isPrerelease=true`を確認。リリース対象は`40f2d6e814a9ac9e10132c5cad504088d9921d41`で、Assetsには`WinMD_0.1.8_x64-setup.exe`（6,242,916バイト）と`SHA256SUMS.txt`（92バイト）がある。GitHub側のexeのdigestも記録済みSHA-256と一致した。

curlの設定ファイル・認証ヘッダー・Cookieを使わず、リポジトリHTML、リリースHTML、両READMEのraw、日本語READMEのHTML、スクリーンショット3枚、チェックサム、インストーラーの計10 URLを取得した。両READMEと画像3枚はローカルとバイト一致し、取得したexeは`sha256sum -c SHA256SUMS.txt`でOKとなった。結果は`.tools/public-release-0.1.8/`に保存した。ブラウザの描画・インストーラーの新規実行はこの公開確認には含まない。

両READMEにv0.1.8の直接ダウンロード・リリースノート・チェックサムのリンクを追加し、公開準備中の説明を公開済みプレリリースへ更新した。開発ガイドと告知案も同じ配布状況へ更新。Prettier全体チェックが成功し、README・告知案・リリースノート内のローカルリンク/画像39件が存在することを確認した。アプリコードは変更していないため、直前の公開資料更新で成功した型検査・32件のフロントエンドテスト・ESLint・Vite build、Linux14件/Windows15件のRust test・clippy・fmtの記録を引き継ぐ。Twitter投稿はしていない。

## v0.1.8配布前の成果物確認

既存のv0.1.8インストーラー（6,242,916バイト）のSHA-256が、0.1.8ビルド時の記録`c16e57ca25f9763fe7cd2c2666dec21cff9fe352ed96e37678ff08b39880e3db`と一致した。7-Zipの`t`と隔離フォルダーへの展開に成功。展開したexeはTauri標準のNSIS識別マーカーNSS/UNKだけを正規化してビルド済みexeと完全一致し、WebView2Loader.dll・MIT LICENSE・第三者ライセンス通知は現在の原本とハッシュ一致した。FileVersion/ProductVersionはいずれも0.1.8。

ビルド済みアプリの変更を含む`5aa452f`から今回の公開資料更新までは文書・画像の変更のみで、アプリコード・依存lockfile・バージョン変更はない。既存の確認済みインストーラーを配布し、再ビルド・再インストールは行わない。署名なしGNU試用版であるため、GitHub Releasesではプレリリースとして扱い、未完了のGUI/インストール受入をリリースノートとREADMEに明記する。チェックサムファイルも配布する。

公開前の4コミットを既知の秘密鍵・GitHub/OpenAI/AWS認証情報パターンで検索し、一致はなかった。これは限定的な形式検索であり、網羅的な秘密情報監査ではない。生成物や`.tools/`はGitに含めず、インストーラーはReleasesのAssetsへ掲載する。

## 公開準備：README・スクリーンショット・告知文

日本語・英語READMEを、実画面、主な機能、公開用ダウンロード先、使い方、ショートカット、制限の順に更新した。作業フォルダー内のインストーラーへのリンクを一般利用者向けのGitHub Releasesへ変更し、バイナリ未公開の説明を付けた。開発ガイドの生成物名は現行0.1.8へ更新。アプリのコード・バージョン・依存のlockfileは変更していない。

GitHubの確認時点でリポジトリはPRIVATE、`gh release list --limit 5`は空だった。リポジトリの公開範囲変更・リリース作成・Twitter投稿は行っていない。公開後に使う文案と公開準備中の文案を`docs/announcement.md`へ分け、添付順と代替テキスト案を付けた。

Windows上のインストール済みWinMD（exeのFileVersion/ProductVersionともに0.1.8）で、`docs/examples/notes.ja.md`と`notes.en.md`をCtrl+Oから開いた。見出し・チェックリスト・表・コードの左右表示、Alt+FでPDF出力/印刷/ショートカットの表示、Escでメニューを閉じる操作を確認。サンプルの外部整形後、変更内容の反映と「外部の変更を反映しました」の表示も確認した。撮影は対象のWinMDウィンドウだけに限定し、JPEG3枚（各1182×831）を再圧縮せず保存した。撮影手順と対象サンプルは`docs/screenshots/README.md`に記載した。

型検査、Vitest 9ファイル32件、ESLint、Prettier全体チェック、Vite buildが成功。プロジェクトスクリプトと同じ各ローカルCLIを直接実行した。RustはLinux14件・Windows15件のcore test、Windows desktop/Linux coreのall-targets clippy（-D warnings）、fmt checkが成功（`.tools/validate-readme-publication-20261028.log`）。既存のViteチャンクサイズ警告は継続。README・告知・画像説明・サンプル内のローカルリンク/画像46件はすべて存在し、PillowでJPEGの形式・寸法を確認した。

初回のpnpm実行はサンドボックス内でnode_modulesの再構成が停滞したため中止し、通常権限の実行でローカルキャッシュからoffline/frozen-lockfile復元した。esbuildのサンドボックス内での読み取り拒否も、通常の実行環境で再検証して解消した。依存バージョンやlockfileの更新はない。

今回のGUI確認は文書表示・メニュー・外部更新に限る。実クリップボード、PDF保存ダイアログ、実プリンター、IME、インストーラー全体の受入を完了したとは扱わない。新しいネイティブビルド・インストーラーは生成していない。GitHubの非ログイン状態でのREADME/画像表示も、まだ非公開のため未確認。公開後の確認手順をmanual-tests.mdへ追加した。

## 更新版0.1.8：タイムスタンプ形式

Windows x64 GNUリリース・NSIS生成と7-Zipの`t`が成功（`.tools/final-build-0.1.8.log`）。成果物は`target/verified/x86_64-pc-windows-gnu/release/bundle/nsis/WinMD_0.1.8_x64-setup.exe`、6,242,916バイト、SHA-256 `c16e57ca25f9763fe7cd2c2666dec21cff9fe352ed96e37678ff08b39880e3db`。既存の署名なし・クロスビルド・チャンクサイズ警告は継続。既存インストールの置き換えとcommit/pushはしていない。

F5/編集メニューで挿入する日時を`yyyy/mm/dd hh:mm:ss`（PCローカル時刻・24時間制）へ変更。年は4桁、月日・時分秒は2桁とし、画像ファイル名の形式は変更していない。入力日時と出力例に食い違いがあったため、指定された形式に従って実際の日時をそのまま表示する実装とした。

既存テストの日時を2026年1月3日8時32分2秒へ更新し、`2026/01/03 08:32:02`の出力・選択置換・Undo/Redoを確認。Vitest 9ファイル32件、型検査、ESLint、Prettier、Vite buildが成功。RustのLinux14件・Windows15件、all-targets clippy（Windows desktop/Linux core、-D warnings）、fmt checkも成功（`.tools/validate-0.1.8.log`）。実GUI操作は今回未実施。

## 更新版0.1.7：左右の見出し行を削除

Windows x64 GNUリリース・NSIS生成と7-Zipの`t`が成功（`.tools/final-build-0.1.7.log`）。成果物は`target/verified/x86_64-pc-windows-gnu/release/bundle/nsis/WinMD_0.1.7_x64-setup.exe`、6,242,383バイト、SHA-256 `4a2cc052cd8bf289df057723d9535ff9cff864f472f6963cc0eb8c47798c5bcd`。既存の署名なし・クロスビルド警告は継続。インストール済みアプリの置き換えとcommit/pushはしていない。

「MARKDOWN／ソース」「PREVIEW／プレビュー」の2行と専用CSSを削除。左右のsectionのaria-label、iframeのtitle、編集領域のラベルは残し、画面上の見出し行だけをなくした。

型検査、Vitest 9ファイル32件、ESLint、Prettier、Vite buildが成功。RustのLinux14件・Windows15件、all-targets clippy（Windows desktop/Linux core、-D warnings）、fmt checkも成功（`.tools/validate-0.1.7.log`）。既存のチャンクサイズ警告は継続。実GUIでの表示・操作は今回未実施。manual-tests.mdへ確認手順を追加した。

## 更新版0.1.6：フルパスをタイトルへ移動

タイトルを`ファイル名 (フルパス)`形式に変更し、メニュー直下のパス行・CSS・DOM参照を削除。表示ではWindowsの`\\?\`を外し、`\\?\UNC\server\share\...`は通常の`\\server\share\...`にする。I/Oに使用するcanonical pathは加工しない。未保存の`*`と保存先のない文書の「無題」を維持し、既存のrefresh経由でSave As後もタイトルを更新する。

TypeScript型検査、Vitest 9ファイル32件、ESLint、Prettier、Vite buildが成功。削除したパス行を使っていた既存メニューテストの外側クリック先は編集領域に変更した。RustはLinux14件・Windows15件、all-targets clippy（Windows desktop/Linux core、-D warnings）、fmt checkが成功（`.tools/validate-0.1.6.log`）。Windows x64 GNUリリース・NSIS生成と7-Zipの`t`が成功（`.tools/final-build-0.1.6.log`）。既存のチャンクサイズ・署名なし・クロスビルド警告は継続。

成果物：`target/verified/x86_64-pc-windows-gnu/release/bundle/nsis/WinMD_0.1.6_x64-setup.exe`、6,245,036バイト、SHA-256 `fb9f8804da1843894047fd3e525cfdee8aa2e5844bf667ef5efef3d31f8dcb91`。

実GUIのタイトル表示・UNC共有・Save Asと、インストーラーの対話操作は今回未実施。manual-tests.mdへ手順を追加した。既存インストールの置き換えとcommit/pushはしていない。

## 更新版0.1.5：編集メニュー

「編集 (E)」（Alt+E）に、元に戻す（Ctrl+Z）、切り取り（Ctrl+X）、貼り付け（Ctrl+V）、選択削除（Del）、検索（Ctrl+F）、次/前（F3/Shift+F3）、置換（Ctrl+H）、タイムスタンプ（F5）を追加し、キーを各項目右に表示した。タイムスタンプはローカル時刻の年2桁`YYMMDD_HHMMSS`（例：`261027_123456`）。F5によるWebView再読み込みを抑止する。画像ファイル名の年4桁形式は維持する。ファイル/編集のメニュー操作を共有し、左右移動、disabled項目、最小ウィンドウのスクロールに対応した。

切り取り・メニュー貼り付けは公式Tauri clipboard-manager 2.5.0をRustから使用。所有文書を検証する専用コマンドに限定し、汎用JSプラグイン権限は追加していない。通常のCtrl+X/Vはエディタの標準動作を維持する。画像のメニュー貼り付けはPNGへ変換し、既存の保存/位置追跡処理へ渡す。切り取りは書き込み成功前に本文を消さず、非同期処理中の文書/選択変更を検出して中止する。メニュー表示・起動時にクリップボードの内容は読み取らない。

実施済み：TypeScript型検査、ESLint、Prettier、Vite build、Vitest 9ファイル32件。追加試験はタイムスタンプの選択置換とUndo/Redo、クリップボード失敗時の本文保持・途中変更の拒否、テキスト改行正規化、画像メニューと既存保存処理の接続、検索の前後/折り返し、置換欄のフォーカス、読み取り専用、Alt+Eと左右メニュー移動。クリップボードはモックを使用し、実ユーザーの内容を読み書きしていない。

RustはLinux14件・Windows15件のcore test、desktop Windows/core Linuxのall-targets clippy（-D warnings）、fmt checkが成功（`.tools/validate-0.1.5.log`）。Windows x64 GNUリリースとNSIS生成に成功（`.tools/final-build-0.1.5.log`）。7-Zipの`t`、展開後exeの標準UNK→NSSマーカー正規化比較、ライセンス通知全文のハッシュ照合が成功した。追加依存の全文通知を再生成し、clipboard-winのBSL-1.0本文も公式SPDXから補足した。既存のチャンクサイズ・署名なし・クロスビルド警告は継続。

インストーラー：`target/verified/x86_64-pc-windows-gnu/release/bundle/nsis/WinMD_0.1.5_x64-setup.exe`、6,243,013バイト、SHA-256 `03600e24b59d19de014fa4f2f4270fe500eef538fe131b64fb81fea74b4df790`。

未実施：実GUIのメニュー/キー操作、実クリップボードのテキスト・画像貼り付け、IMEとの組み合わせ、v0.1.5インストーラーの対話受入。手順はmanual-tests.mdへ追加済み。既存インストールの置き換え、commit/pushは行っていない。

## 更新版0.1.4：上部バーの簡素化

右上の「検索・置換」と外部画像許可チェックを削除し、それらを参照していたイベント登録・印刷時のdisabled切り替え・CSSも削除した。左上を「ファイル (F)」に変更し、Fを下線表示。既存のAlt+F、Ctrl+F／Ctrl+Hを維持する。外部画像は初期ブロックのままで、現在のUIには許可操作を置かない。

`pnpm run check`、`pnpm run test`（8ファイル25件）、`pnpm run lint`、`pnpm run build`が成功。削除したボタンをフォーカスする既存メニューテストは、既存の分割境界へ変更した。RustはLinux14件・Windows15件のtest、desktop Windowsとcore Linuxのclippy（all-targets、-D warnings）、fmt checkが成功。フロントエンド約724 kBのチャンク警告は継続。

Windows x64 GNUリリースとNSIS生成が成功し、`.tools/final-build-0.1.4.log`の`Finished 1 bundle`を確認。7-Zipの`t`も成功。署名なし・クロスビルド警告は継続。インストーラーは4,994,430バイト、SHA-256は`37637689702aad9aa6a772dc56890ae0c25151c1188afad06552c9671791b527`。

成果物：`target/verified/x86_64-pc-windows-gnu/release/bundle/nsis/WinMD_0.1.4_x64-setup.exe`。実GUIでの表示・キー操作・インストールは今回未実施。既存インストールは置き換えていない。manual-tests.mdへ受入手順を追加し、README両言語の説明とインストーラーリンクを更新した。

## 更新版0.1.3：ファイルメニュー・PDF・印刷

ファイルメニュー（Alt+F、キー表示、矢印/Home/End/Esc操作）、PDF保存先選択、印刷（Ctrl+P）、全ウィンドウへの安全な終了要求を追加。タブは追加せず、画面内ロゴとタイトルの「— WinMD」を削除した。PDF/印刷は未保存本文のサニタイズ済みプレビューを使用し、原本を自動保存しない。PDFはネイティブWebView2で生成後、既存のatomic_saveで保存する。32 MiB上限、.pdf以外の保存先拒否、開いている文書の上書き拒否、上書き確認後の外部変更比較を実装した。

2026-10-27、既存のWindows/WSL GNU環境で実施：

| 検証                                                                                                | 結果                                                                                                                                                                                                               |
| --------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `pnpm run check` / `pnpm run lint` / `pnpm run build`                                               | 成功。Viteの約724 kBチャンク警告は継続                                                                                                                                                                             |
| `pnpm run test`                                                                                     | 8ファイル25件成功。メニューのAlt+F/キー移動/disabled/IMEガード、印刷画像待機・失敗・timeout、最新未保存本文とXSS/外部画像ブロックの印刷スナップショットを追加                                                      |
| `test -p winmd-core` / `test -p winmd-core --target x86_64-pc-windows-gnu`                          | Linux14件、実Windows15件成功                                                                                                                                                                                       |
| desktop Windows `clippy --all-targets` / core Linux `clippy --all-targets` / `fmt --all -- --check` | 成功（`-D warnings`）。プローブ修正後のexample clippyも再確認                                                                                                                                                      |
| Windows x64 GNUリリース / NSIS                                                                      | 成功。ログ`.tools/final-build-0.1.3.log`で`Finished 1 bundle`。署名なし・クロスビルド警告あり                                                                                                                      |
| 7-Zip `t` / 展開照合                                                                                | 成功。exeの標準UNK→NSSマーカー3バイトだけを正規化して全体一致、WebView2Loader.dllと第三者ライセンス全文はハッシュ一致                                                                                              |
| 実WebView2 PDFプローブ                                                                              | `scripts/build-print-probe-wsl.sh`で生成し、非表示ウィンドウで実行。66,961バイトのPDFを作成、終了コード0・PASS                                                                                                     |
| PDF読取・描画                                                                                       | Windows Miniconda baseのPyMuPDFで5ページ全てのA4寸法、日本語見出しと末尾END_OF_DOCUMENT、SHOULD_NOT_PRINT不在を確認。全5ページをPNGにして目視し、文字欠け・重なりなし、表ヘッダー繰り返しとコード/引用の表示を確認 |

PDFの試験出力は`.tools/print-smoke-0.1.3.pdf`、ログは同名`.log`/`.err`、描画は`.tools/print-smoke-page-1.png`〜`5.png`。固定fixtureと製品の印刷CSS・PDF生成関数を使い、実プリンターとユーザー文書には触れていない。WebView2終了時に`Failed to unregister class Chrome_WidgetWin_0 ... 1412`が標準エラーへ出たが、PDF生成・検証・プロセス終了は成功した。

プローブ初回はexeにCommon Controls v6のマニフェストがなくWindowsローダーで停止したため、専用ビルドスクリプトで埋め込んだ。次にdata URLの非許可を確認したため、製品の権限は広げずテスト専用localhost fixtureへ変更した。最終プローブで上記PASSを確認した。pnpm 11の組み込み`check`による別処理を避け、プロジェクトの型検査は明示的に`pnpm run check`で実行した。依存は既存ローカルstoreからoffline/frozen-lockfileで復元しており、ライブラリのバージョン更新はしていない。

**未実施**：最終アプリ上のクリック/Alt+F、保存ダイアログのキャンセル・上書き、実プリンター、印刷プレビューUI、複数dirty文書の終了確認、v0.1.3インストーラーの対話受入。これらを実施済みとは扱わない。手順をmanual-tests.mdへ追加済み。

| 0.1.3成果物                                                                           | SHA-256                                                            |
| ------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| `target/verified/x86_64-pc-windows-gnu/release/winmd.exe`                             | `ba672b60763ae0527eb9ffcd7a81593890c7c9aee83a3de5a5df900d4b56917a` |
| `target/verified/x86_64-pc-windows-gnu/release/bundle/nsis/WinMD_0.1.3_x64-setup.exe` | `181a446809e332fe06ccf7c6ffbe96a62eeb3206f51d136ff658a66f53ce0035` |

インストーラーは4,995,111バイト。既存のインストール済みアプリは置き換えていない。

## 更新版0.1.2：関連付け起動の修正

ユーザー環境で.mdのダブルクリックがWindowsのアクセスエラーになった。実際のHKCUを読み、WinMD.md、WinMD.markdown、Applications/winmd.exeのopen commandに余計な`$`付き引用符が入っていたことを確認。例：`$"...\winmd.exe$" $"%1$"`。NSISのシングルクォート内で不要なドル記号を付けた実装ミスだった。権限を広げる対処は行っていない。

修正はNSISの文字列を`'"$INSTDIR\winmd.exe" "%1"'`、アイコンを`'"$INSTDIR\winmd.exe",0'`へ変更するもの。現在の既知の不正6値は`repair-associations.ps1`で事前検証・バックアップ後に修復した。ユーザーが選択したUserChoiceのProgId/Hashは不変。バックアップは`.tools/association-backups/20261026_234902-4423a786d7444a5ca9f7107a9c64e297.json`。

`test-associations.ps1`はフックの実WriteRegStr行を取り出し、書き込み先だけをGUID付きのテストキーへ変更してNSISをコンパイル・サイレント実行する。空白・日本語を含む仮インストール先で6値の完全一致とUserChoice不変を確認してPASS。実際の関連付けをテストで変更せず、終了時にテストキーを削除した。

修復後、`.tools/association-smoke/日本語 (関連付け確認).md`をStart-Processのシェル関連付けで開き、インストール済み`%LOCALAPPDATA%/WinMD/winmd.exe`が起動し、`日本語 (関連付け確認).md — WinMD`のタイトルが出たことを確認。ユーザーのデスクトップ文書は変更していない。これは関連付け経由の起動確認であり、0.1.2インストーラーの全GUI受入ではない。

フロントエンド19件、Windows Rust15件、Linux Rust14件、型チェック、ESLint、clippy、Prettier、Rust fmt、Viteビルドが成功。実行コマンドは前版と同じ検証コマンドと`./scripts/test-associations.ps1`、修復前の`./scripts/repair-associations.ps1 -WhatIf`、確認後の同スクリプト実行。修復後の再実行は「already correct」となり、再書き込みしないことも確認した。

`.tools/build-verified.sh`でWindows x64 GNUリリースとNSISを生成し、`Finished 1 bundle`を確認。ログは`.tools/final-build-0.1.2.log`。7-Zipの`t`検査と展開照合も成功し、exeは標準UNK→NSS識別子だけを正規化して全体一致、WebView2Loader.dll・通知全文は完全一致した。署名なし・クロスビルド・チャンクサイズの警告は継続。インストーラーは4,972,008バイト。

| 0.1.2成果物                                                                           | SHA-256                                                            |
| ------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| `target/verified/x86_64-pc-windows-gnu/release/winmd.exe`                             | `2cf6d4d58c1c28ecc67a15da6e2c488e5c1a04895b81ae7f463ccb688a379e4a` |
| `target/verified/x86_64-pc-windows-gnu/release/bundle/nsis/WinMD_0.1.2_x64-setup.exe` | `3b4200512841e4e44b48b30e24d8e688437b098ccda631966b4d1e4d755a8941` |

以下の0.1.1以前の配布物は関連付け文字列に不具合があるため、再インストールには0.1.2以降を使用する。

## 更新版0.1.1（23:35 JSTビルド）

追加内容はクリップボード画像のCtrl+V、cleanな文書への外部変更自動反映、Windows既定アプリ一覧への登録と設定画面への任意の案内。READMEとmanual-tests.mdに操作・制限・追加受入手順を記載した。

| 実行したコマンド相当                                                                                                                          | 結果                                                                                                                                                                        |
| --------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm install --offline --frozen-lockfile --store-dir .tools/pnpm-store`                                                                      | 成功。既存lockfileと整合                                                                                                                                                    |
| `pnpm check`、`pnpm lint`、`pnpm build`                                                                                                       | 成功。JS約720kBのチャンクサイズ警告は継続                                                                                                                                   |
| `pnpm test`                                                                                                                                   | 6ファイル19件成功。画像の遅延挿入・Undo/Redo・貼り付け中の編集・失敗時保持・通常テキスト貼り付け・SVG/サイズ拒否、外部通知集約・dirty/busy保護・エラー後再試行を追加        |
| `bash scripts/rust-wsl.sh test -p winmd-core --target x86_64-pc-windows-gnu`                                                                  | Windows実行ファイルで15件成功。実PNGを文書フォルダーへ作成、指定形式名、同名保護、壊れたPNG/不正名/不明文書/未保存/読み取り専用/保存失敗拒否、外部置換読込とdirty保護を追加 |
| `bash scripts/rust-wsl.sh test -p winmd-core`                                                                                                 | Linux側14件成功                                                                                                                                                             |
| `bash scripts/rust-wsl.sh check -p winmd --target x86_64-pc-windows-gnu`                                                                      | 成功                                                                                                                                                                        |
| `bash scripts/rust-wsl.sh clippy -p winmd --target x86_64-pc-windows-gnu -- -D warnings`、coreの`--all-targets`、`cargo fmt --all -- --check` | 成功                                                                                                                                                                        |
| `cargo metadata --locked --format-version 1 --filter-platform x86_64-pc-windows-gnu`、`node scripts/licenses.mjs`                             | 成功。png/chronoの依存・通知を確認、両lockfileを保持                                                                                                                        |
| `.tools/build-verified.sh`（`CARGO_TARGET_DIR=target/verified`）                                                                              | Windows x64 GNUリリースとNSIS成功。ログ：`.tools/final-build-0.1.1.log`。署名なし・クロスビルドの警告あり                                                                   |
| 7-Zip 26.00 `t`、テスト用フォルダーへの展開と内容比較                                                                                         | 成功。WebView2Loader.dll・通知全文はハッシュ一致。exeは標準のUNK→NSS識別子3バイトのみの差を正規化して全体一致                                                               |

実行ファイルは25,259,498バイト、NSISは4,970,832バイト。今回もMSVCビルド、実クリップボードからWebView2への貼り付け、非PNGの実画像変換、実Codex操作とのGUI連携、実インストールと.mdの設定画面・既定選択・アンインストールは未実施。新しいGUI試験を実施済みとは扱わない。クリップボードのテストは合成pasteイベントとモック保存、Rust側は一時ディレクトリの実PNGを使用し、ユーザーのクリップボードや本物の文書を読み書きしていない。

| 最新成果物                                                                            | SHA-256                                                            |
| ------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| `target/verified/x86_64-pc-windows-gnu/release/winmd.exe`                             | `34881437369370ed22bb1202975a35e615731400385ba4eae4b167ac67bbb217` |
| `target/verified/x86_64-pc-windows-gnu/release/bundle/nsis/WinMD_0.1.1_x64-setup.exe` | `3719e41f747400d21c32fe1e3a43fbdc56e79856c5ded4a5e14c7538dc08c976` |

以下は初版の履歴であり、0.1.0のハッシュは更新されたexeには当てはまらない。

## 環境

- Windows x64、OS build 26200、WebView2 155.0.4283.62（Tauri CLI infoで確認）。
- Node 24.19.0、pnpm 11.25.0。
- Windows側MSVC/SDK/Rustなし。WSL Ubuntu 24.04・既存MinGW GCC 13.2.0を利用。
- Rust 1.99.1、rustfmt/clippyはプロジェクト内 `.tools` に導入。ユーザーの既存Rust設定・OSパッケージは変更していない。
- Tauri Rust 2.12.5 / JS・CLI 2.12.4、CodeMirror 6、marked 16.4.2、DOMPurify 3.4.17。正確な依存は両lockfileを参照。

## 初版0.1.0で実行した検証

以下は実行済み。シェルのPATHにnpm/pnpmがなかったため、Windows側では実際には `node <bundled-pnpm>/bin/pnpm.cjs` またはローカルの各CLIのJSエントリーを使用した。`CI=true`を初回から設定。Pythonは使用していない。

| コマンド相当                                                                                                      | 結果                                                                                                                                                |
| ----------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm install --store-dir .tools/pnpm-store`                                                                      | 成功。pnpm-lock.yaml作成。ESLint 9のサポート終了警告あり                                                                                            |
| `pnpm check` (`tsc --noEmit`)                                                                                     | 成功                                                                                                                                                |
| `pnpm test` (`vitest run`)                                                                                        | 4ファイル・11件成功。文書独立、保存中追加入力、キュー失敗回復、debounce/max-wait、古い変換結果拒否、連続入力中の結果採用、XSS・画像・危険URL、1万行 |
| `pnpm lint` (`eslint src tests scripts` と `prettier --check .`)                                                  | 成功（最終ドキュメント整形後も再確認）                                                                                                              |
| `pnpm build` (`tsc --noEmit && vite build`)                                                                       | 成功。メインJS約716kBのチャンク警告あり                                                                                                             |
| `bash scripts/rust-wsl.sh test -p winmd-core`                                                                     | Linux側：10件成功                                                                                                                                   |
| `bash scripts/rust-wsl.sh test -p winmd-core --target x86_64-pc-windows-gnu`                                      | Windows実行ファイルで11件成功。実Windows ReplaceFileW、新規作成、共有なしロック、保存失敗注入、形式保持、競合、画像範囲を検証                       |
| `bash scripts/rust-wsl.sh check -p winmd --target x86_64-pc-windows-gnu`                                          | Tauri全体のWindows向けコンパイル成功                                                                                                                |
| `bash scripts/rust-wsl.sh clippy -p winmd-core --all-targets -- -D warnings`                                      | 成功                                                                                                                                                |
| `bash scripts/rust-wsl.sh clippy -p winmd --target x86_64-pc-windows-gnu -- -D warnings`                          | 成功                                                                                                                                                |
| `bash scripts/rust-wsl.sh fmt --all -- --check`                                                                   | 成功                                                                                                                                                |
| `cargo metadata --locked --format-version 1 --filter-platform x86_64-pc-windows-gnu`、`node scripts/licenses.mjs` | ライセンス通知を生成。本文がパッケージ外にあるものは補足通知と同じ上流の本文を使用                                                                  |
| `cargo build -p winmd --release --target x86_64-pc-windows-gnu --features custom-protocol`                        | 成功。最終版のCARGO_TARGET_DIRは `target/verified`                                                                                                  |
| Tauri CLI `bundle --target x86_64-pc-windows-gnu --bundles nsis`                                                  | 最終版で `Finished 1 bundle`。署名なし・クロスビルド警告あり                                                                                        |
| 7-Zip `t` によるNSIS検査                                                                                          | アーカイブとして整合性確認。インストール試験とは別                                                                                                  |

Rustの追加試験には保存中の外部変更注入を含む。Windowsだけの11件目は共有なしファイルロックでの失敗・再試行。テストは一時ディレクトリだけを使用。

## 修正した問題と環境上の経緯

- Windows実テストでtempfileハンドルによるReplaceFileWの共有違反を検出。sync後に `into_temp_path()` でファイルハンドルを閉じてから置換するよう修正し、Windowsテストを再実行して成功。
- 連続入力中のプレビューで、入力リビジョンに完全一致する結果だけを採用すると更新が延期されうるため、最後にWorkerへ要求したリビジョンと照合するよう修正。遅い古い結果の排除と、連続入力中の直近スナップショットの採用を自動テスト。
- Tauriソースも確認し、Emitter::emitが全体配送であることを確認。閉じる要求・外部変更通知は明示したEventTarget::webview_windowへのemit_toへ変更し、受信もgetCurrentWebviewWindow().listenへ限定。コンパイル確認後に配布物を再生成。最終GUIでの配送受入は未実施。
- サンドボックス内ではWSLがE_ACCESSDENIED、esbuildが親ディレクトリでアクセス拒否。必要なテスト/ビルドだけ通常権限の実行へ切り替えた。
- WSL1ではLinux Nodeを直接実行するとExec format errorとなるため、標準ELFローダー経由で公式Linux Node/Tauri CLIを実行した。
- NSISはUbuntu公式debを.toolsへ展開し、wrapperでNSISDIRを指定。OSへインストールしなかった。
- 起動中の初期試作ファイルへの再bundleではPermission deniedが出た。初期生成物を最終扱いせず、別の `target/verified` に修正版を新規ビルドして最終bundle成功を確認。

## GUIで確認できた範囲

初期GNU試作を `.tools/gui/日本語 (テスト)/a.md` とb.mdの複数引数でWindows起動。単一プロセスにタイトルの異なる2独立ウィンドウが存在することを確認した。a.mdを前面表示し、左右分割、CodeMirror、行番号、日本語本文、GFMタスク・表、相対PNG、外部画像のブロック表示をスクリーンショットで目視した。

computer-useの最初の起動操作はアプリ承認タイムアウト。非UI起動後に画面確認はできたが、編集領域への操作時に実ユーザー入力が検出され、その後の再確認でEscによる操作停止が通知された。以後GUI操作は行っていない。**入力・保存・Undo・終了確認をGUIで実施済みとは扱わない。** 初期試作のウィンドウは未保存編集を守るため強制終了しない。最終バイナリは別の出力先で、初期試作を上書きしていない。

## 性能試験の境界

Vitest/jsdom、1万行・日本語リスト＋強調＋インラインコードの固定入力で1回計測：CodeMirror EditorStateの100追記4ms、marked変換81ms、jsdom DOMPurify939ms。これはWebView2の描画・IME・入力遅延を測定していない。環境差もあるため合格の時間閾値には使わず、実画面性能はN手順で確認する。Workerによる変換は実装済みだが、DOMサニタイズ/更新は主スレッドに残る。

## 残っている受入確認

MSVCでのビルド、最終成果物のGUI再確認、IME実変換・再変換、ウィンドウのスナップ/複数モニター、追加起動と同一ファイルフォーカスの実GUI試験、保存/終了/外部変更の実GUI試験、Save As後の画像基準、外部通信の実測、NSIS実インストール・関連付け・アンインストール、クリーン環境のWebView2不足時導入、1万行の体感性能。手順は `manual-tests.md` に用意した。

commit/push、リリース公開、外部サービス登録、実ユーザー文書の変更、既定アプリ変更は実行していない。

## 初版0.1.0の配布物の照合（当時の値）

2026-10-26 23:08 JSTの生成物を7-Zip 26.00で `t` 検査し、NSISとして整合性を確認。テスト専用フォルダーへ展開してWebView2Loader.dllと最新third-party-licenses.txtのSHA-256がソース側と一致することも確認した。

梱包内のwinmd.exeと直接実行用winmd.exeの差は、Tauriが標準で書き換える `__TAURI_BUNDLE_TYPE_VAR_UNK` → `__TAURI_BUNDLE_TYPE_VAR_NSS` の3バイトだけ。全バイト比較とTauri Utils 2.10.2のplatform.rsの定義で確認した。実装コードの差ではない。

| 成果物                                                                                | SHA-256                                                            |
| ------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| `target/verified/x86_64-pc-windows-gnu/release/winmd.exe`                             | `4451D4C63B551E655CD7B50092C08B42F50679F907C1890A1AE8F40C2EBE7B10` |
| `target/verified/x86_64-pc-windows-gnu/release/bundle/nsis/WinMD_0.1.0_x64-setup.exe` | `208784ECF2133D5778762CA7FE63119C179F91B167934105B38A279F86B70D32` |

実行ファイル24,728,568バイト、インストーラー4,815,961バイト。インストーラーにwinmd.exe、WebView2Loader.dll、LICENSE、通知全文を含むことを確認。署名とインストール動作を検証したものではない。
