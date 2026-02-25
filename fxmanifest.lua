fx_version 'cerulean'
game 'gta5'

author 'Rambo3Dev'
description 'Premium Loading Screen V3 — $5K Edition'
version '3.0.0'

loadscreen 'html/index.html'
loadscreen_cursor 'yes'
loadscreen_manual_shutdown 'yes'

files {
    'html/index.html',
    'html/css/style.css',
    'html/script/main.js',
    'html/video/freestockvideo.mp4',
    'html/logo/logo.png',
    'html/logo/person1.png',
    'html/logo/person2.png',
    'html/logo/person3.png',
    'html/logo/person4.png',
    'html/song/song1.mp3',
    'html/song/song2.mp3',
    'html/song/song3.mp3',
}

server_script 'server.lua'
client_script 'client.lua'
