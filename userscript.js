// ==UserScript==
// @name         GeoFS Custom Pitch & Roll Hold (FBW)
// @namespace    http://tampermonkey.net
// @version      1.0
// @description  Implements pitch tilt hold and roll bank hold for GeoFS aircraft
// @author       Bruh0000-sad (creds to Arakim Tayo)
// @match        *://*about:sanitized*
// @match        *://https://geo-fs.com*
// @match        https://beta.geo-fs.com/*
// @grant        none
// ==/UserScript==

(function() {
    'use strict';

    function initMod() {
        geofs.animation.values.computedPitch = 0;
        geofs.animation.values.computedYaw = 0;
        geofs.animation.values.computedRoll = 0;

        let lastPitchValue = 0;
        let gLimitedPitch = 0;
        let increment = 0;
        let deadZone = 0.01;
        let tiltToHold = 0;
        let pitchStage1 = 0;

        function computePitch() {
            // Implement tilt hold
            if (geofs.animation.values.pitch <= deadZone && geofs.animation.values.pitch >= -deadZone) {
                if (geofs.animation.values.atilt >= tiltToHold) {
                    pitchStage1 = pitchStage1 + 0.01;
                }
                if (geofs.animation.values.atilt <= tiltToHold) {
                    pitchStage1 = pitchStage1 - 0.01;
                }
            } else {
                tiltToHold = geofs.animation.values.atilt;
                pitchStage1 = geofs.animation.values.pitch;
            }
            geofs.animation.values.computedPitch = clamp(pitchStage1, -1, 1);
        }

        let maxBA = 50;
        let bankToHold = 0;
        let rollStage1 = 0;

        function computeRoll() {
            if (geofs.animation.values.roll <= deadZone && geofs.animation.values.roll >= -deadZone) {
                if (geofs.animation.values.aroll <= bankToHold) {
                    rollStage1 = rollStage1 - 0.001;
                }
                if (geofs.animation.values.aroll >= bankToHold) {
                    rollStage1 = rollStage1 + 0.001;
                }
            } else {
                rollStage1 = geofs.animation.values.roll;
                bankToHold = geofs.animation.values.aroll;
            }
            geofs.animation.values.computedRoll = clamp(rollStage1, -1, 1);
        }

        function assignControlSurfaces() {
            const parts = geofs.aircraft.instance.parts;
            if (parts.elevator_left && parts.elevator_left.animations[0]) {
                parts.elevator_left.animations[0].value = "computedPitch";
            }
            if (parts.elevator_right && parts.elevator_right.animations[0]) {
                parts.elevator_right.animations[0].value = "computedPitch";
            }
            if (parts.aileron_left && parts.aileron_left.animations[0]) {
                parts.aileron_left.animations[0].value = "computedRoll";
            }
            if (parts.aileron_right && parts.aileron_right.animations[0]) {
                parts.aileron_right.animations[0].value = "computedRoll";
            }
        }

        // Apply control surfaces initially and run main loop
        assignControlSurfaces();

        setInterval(function() {
            computePitch();
            computeRoll();
        }, 10);

        console.log("GeoFS Pitch & Roll Hold Userscript Loaded!");
    }

    // Wait until GeoFS and the aircraft instance are fully initialized
    const waitForGeoFS = setInterval(function() {
        if (
            typeof geofs !== "undefined" &&
            geofs.animation &&
            geofs.animation.values &&
            geofs.aircraft &&
            geofs.aircraft.instance &&
            geofs.aircraft.instance.parts &&
            typeof clamp === "function"
        ) {
            clearInterval(waitForGeoFS);
            initMod();
        }
    }, 500);
})();
