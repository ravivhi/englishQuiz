# R8 shrinks and optimizes the release build. Keep what is reached by name from outside the Java code:

# the methods the game's page calls (window.EnglishQuizTTS / window.EnglishQuizApp)
-keepattributes JavascriptInterface
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}
