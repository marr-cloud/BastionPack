# Alternative account systems

Use this when some players do not sign in with a Microsoft account (Ely.by, Drasl or another authlib-injector service), or when a player moves from one account system to another.

The template expects Microsoft accounts: leave `AUTH_SERVER` empty in `server/.env` and skip this page. The client and the server must use the same account system. A launcher that changes the client is not enough, because the server checks every session itself.

## Before changing accounts: back up the world

Player data is stored by UUID, and each account system gives a player a different one. After a change, the server sees a new player: empty inventory, no progress, no ownership of claims, and no operator or whitelist entry. Back up the world first ([world data and backups](local-server-docker.md#world-data-and-backups)).

## One alternative system: authlib-injector

`mise run server:up` automates this with a pinned [authlib-injector](https://github.com/yushijinhun/authlib-injector).

1. In `server/.env` set `AUTH_SERVER=ely.by` (or an `https://` Yggdrasil API URL).
2. Run `mise run server:up`. It downloads authlib-injector into `build/authlib/` (checked against `AUTHLIB_SHA256` in `mise.toml`) and starts the server with it.
3. `mise run server:logs` shows `Authentication server: https://ely.by`.

Everyone must then use an account of that auth server; Microsoft accounts are rejected. Leave `AUTH_SERVER` empty to go back.

## Mixed accounts: Drasl (UNVERIFIED)

[Drasl](https://github.com/unmojang/drasl) is an auth server you host yourself. Its `FallbackAPIServers` setting also accepts players from other systems, such as Mojang or Ely.by.

1. Follow the [Drasl recipes](https://github.com/unmojang/drasl/blob/master/doc/recipes.md) to add each system as a fallback, and set `SignPublicKeys = false`.
2. Add `ENFORCE_SECURE_PROFILE=false` to `server/.env`. It sets `enforce-secure-profile` in `server.properties`.
3. Point `AUTH_SERVER` at your instance, for example `https://drasl.example.com/authlib-injector`.

Two systems can have different people with the same name. Drasl tries the fallback servers in order, and its docs warn that someone can register a player's name on an earlier one to impersonate them. Use a whitelist and add only services you trust.

## Loki instead of authlib-injector (UNVERIFIED)

[Loki](https://github.com/unmojang/Loki) (AGPL-3.0) does the same job as authlib-injector and supports nearly every Minecraft version. The template does not download it. To try it, add this JVM argument to the client (in Prism: instance Settings, Java, JVM arguments), and do not combine it with authlib-injector:

```
-javaagent:/path/to/Loki.jar=drasl.example.com
```

The local Docker server has no setting for Loki: you would have to mount the jar and change `JVM_OPTS` in `server/compose.yaml` yourself. The server can keep using authlib-injector through `AUTH_SERVER`.

## Verify it worked

A player from each account system you support joins, and `mise run server:logs` shows no `invalid session` lines.
