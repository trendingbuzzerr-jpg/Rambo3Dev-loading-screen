Citizen.CreateThread(function()
    while not NetworkIsPlayerActive(PlayerId()) do
        Citizen.Wait(100)
    end

    SendLoadingScreenMessage(json.encode({
        eventName = "customEvent",
        type      = "playerLoaded",
        message   = "Welcome to the server!"
    }))

    Citizen.Wait(3000)
    ShutdownLoadingScreenNui()
    ShutdownLoadingScreen()
    DoScreenFadeIn(1000)
end)
