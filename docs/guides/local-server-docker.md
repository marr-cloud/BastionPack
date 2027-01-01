# Local server with Docker

Use this when you want to host the pack for friends from your own PC using Docker and playit.gg.

`server/compose.yaml` runs `itzg/minecraft-server:java21` (it installs the pack from the same `.mrpack` friends use) and the playit.gg agent `ghcr.io/playit-cloud/playit-agent:1.2.0`. Dependabot opens a weekly PR when a newer playit agent image is published; `java21` is a moving tag that follows itzg releases, so `mise run server:update` pulls it.

## Setup

1. Install Docker Desktop and start it.
2. Create the env file and fill it in:

    ```sh
    cp server/.env.example server/.env
    ```

    Set `PLAYIT_SECRET_KEY` (playit.gg dashboard, Agents). `MEMORY` defaults to 4G. Never commit `server/.env`.

3. In the playit dashboard set the tunnel's local address to `minecraft:25565`. The agent shares the compose network with the server, so the service name is the address.

## Run

```sh
mise run server:up
mise run server:logs
```

`mise run server:up` builds a dev pack and starts both containers. `mise run server:up --env-pack` skips the build and uses `MODRINTH_MODPACK` from `server/.env` instead (a `/modpacks/<file>.mrpack` path, or a published Modrinth slug with `MODRINTH_VERSION`). Friends join through the playit address.

Other commands:

- `mise run server:update`: pull images and force a modpack resync after a new build.
- `mise run server:down`: stop everything. The world stays in the Docker volume `bastionpack_minecraft-data`.
- `mise run server:smoke`: boot a throwaway server from the built `.mrpack` and wait for the ready line (this is the CI check).

## World data and backups

The server keeps `/data` (world, configs, installed mods) in the named volume `bastionpack_minecraft-data`, not in a folder of the repo. A bind mount from Windows makes the NeoForge install and world saves very slow on Docker Desktop.

Copy the world out (works while the server runs; stop it first for a consistent copy):

```sh
docker compose -f server/compose.yaml cp minecraft:/data/world server/backups/world
```

Start over with a fresh world: `mise run server:down`, then `docker volume rm bastionpack_minecraft-data`.

`MODRINTH_EXCLUDE_FILES` (comma-separated jar names) is a fallback to skip a file on the server. Prefer fixing the mod's `side` ([wrong-mod-side](wrong-mod-side.md)).

## Accounts

The server accepts Microsoft accounts. For Ely.by, Drasl or mixed accounts, see [alternative-accounts](alternative-accounts.md).

## Verify it worked

`mise run server:logs` shows `Done (...)! For help, type "help"`, and a player joins through the playit address. If not, see [server-rejects-connection](server-rejects-connection.md) and [troubleshooting](../troubleshooting.md#docker-missing).
