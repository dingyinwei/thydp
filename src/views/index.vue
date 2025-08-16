<template>
    <div class="container" id="appL">
        <div class="header">
            <div class="logo"></div>
            <div class="nav">殡仪馆业务信息管理系统</div>
            <div class="user"></div>
        </div>
        <div class="main"></div>
    </div>
</template>

<script setup>
import { onMounted, onUnmounted } from 'vue'

onMounted(() => {
    const appElement = document.getElementById('appL')
    if (appElement) {
        appElement.style.display = 'block'
    }

    function arrs(doc, win) {
        const docEl = doc.documentElement
        const resizeEvt = 'orientationchange' in window ? 'orientationchange' : 'resize'

        function recalc() {
            const clientWidth = docEl.clientWidth
            if (!clientWidth) return
            docEl.style.fontSize = 16 * (clientWidth / 1920) + 'px'
        }
        if (!doc.addEventListener) return

        win.addEventListener(resizeEvt, recalc, false)
        recalc()
    }
    
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            arrs(document, window)
        })
    } else {
        arrs(document, window)
    }
})
</script>


<style lang="scss" scoped>
* {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
}

:global(body) {
    margin: 0 !important;
}

:root {
    --primary-color: #409eff;
    --success-color: #7bce64;
    --warning-color: #e6a23c;
    --danger-color: #f56c6c;
    --dark-color: #2c3e50;
    --light-color: #f8f9fa;
    --gray-color: #eef0f3;
    --text-dark: #303133;
    --text-light: #606266;
    --border-color: #dcdfe6;
    --shadow: 0 0.125em 0.75em rgba(0, 0, 0, 0.1);
}

.container {
    width: 100%;
    height: 100vh;
    background-color: #011556;
}

.header {
    width: 100%;
    height: 6em;
    background-color: red;
    display: flex;
    text-align: center;
    line-height: 6em;
}

.logo,
.nav,
.user {
    height: 100%;
    background-color: #7bce64;
}

.nav {
    width: 48%;
    background-color: #e6a23c;
    font-size: 2.4em;
    color: #4ef1fd;
}

.logo,
.user {
    width: 26%;
}

@media (max-width: 75em) {

    .logo,
    .nav,
    .user {
        height: 100%;
        background-color: #7bce64;
    }

    .nav {
        width: 48%;
        background-color: #e6a23c;
        font-size: 2.4em;
        color: #4ef1fd;
    }

    .logo,
    .user {
        width: 26%;
    }
}

@media (max-width: 62em) {

    .logo,
    .nav,
    .user {
        height: 100%;
        background-color: #7bce64;
    }

    .nav {
        width: 48%;
        background-color: #e6a23c;
        font-size: 2.4em;
        color: #4ef1fd;
    }

    .logo,
    .user {
        width: 26%;
    }
}
</style>
