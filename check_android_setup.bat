@echo off
echo ========================================
echo Android SDK Environment Check
echo ========================================

echo.
echo Checking ANDROID_HOME environment variable...
if defined ANDROID_HOME (
    echo ✓ ANDROID_HOME is set to: %ANDROID_HOME%
    if exist "%ANDROID_HOME%" (
        echo ✓ ANDROID_HOME directory exists
        if exist "%ANDROID_HOME%\platform-tools" (
            echo ✓ Platform tools found
        ) else (
            echo ✗ Platform tools not found in ANDROID_HOME
        )
    ) else (
        echo ✗ ANDROID_HOME directory does not exist
    )
) else (
    echo ✗ ANDROID_HOME is not set
)

echo.
echo Checking local.properties file...
if exist "android\local.properties" (
    echo ✓ local.properties file exists
    for /f "tokens=2 delims==" %%i in (android\local.properties) do (
        if not "%%i"=="" (
            set SDK_PATH=%%i
            set SDK_PATH=!SDK_PATH:\=\\!
            echo SDK path in local.properties: !SDK_PATH!
        )
    )
) else (
    echo ✗ local.properties file not found
)

echo.
echo Checking Java version...
java -version 2>&1

echo.
echo Checking Gradle wrapper...
cd android
if exist "gradlew.bat" (
    echo ✓ Gradle wrapper found
    .\gradlew --version
) else (
    echo ✗ Gradle wrapper not found
)
cd ..

echo.
echo ========================================
echo If all checks show ✓, try building with:
echo cd android
echo .\gradlew assembleDebug
echo ========================================
pause