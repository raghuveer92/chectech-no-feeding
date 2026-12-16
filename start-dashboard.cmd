@echo off
setlocal

rem Listen on all network interfaces so the dashboard can be reached via the server IP.
if not defined HOST set "HOST=0.0.0.0"
if not defined PORT set "PORT=3100"
if not defined UPSTREAM_ORIGIN set "UPSTREAM_ORIGIN=http://127.0.0.1:8082"

node "%~dp0server.mjs"
