AddEventHandler('playerConnecting', function(name, setKickReason, deferrals)
    local source = source
    local playerName = GetPlayerName(source) or "Unknown"
    local identifiers = GetPlayerIdentifiers(source)
    local discordId, steamId, license = nil, nil, nil

    for _, id in ipairs(identifiers) do
        if string.find(id, "discord:") then discordId = id
        elseif string.find(id, "steam:") then steamId = id
        elseif string.find(id, "license:") then license = id
        end
    end

    deferrals.handover({
        name        = playerName,
        discord     = discordId or "N/A",
        steam       = steamId or "N/A",
        license     = license or "N/A",
        serverName  = "Rambo's FiveM Roleplay",
        maxPlayers  = GetConvarInt("sv_maxclients", 64),
        playerCount = #GetPlayers()
    })
end)
