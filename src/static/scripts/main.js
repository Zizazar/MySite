const DISCORD_CDN_BASE = "https://cdn.discordapp.com";

function update_discord_data(data) {
    $(".discord_name").text(data.discord_user.display_name);
    $(".discord_avatar")
        .attr('src', `${DISCORD_CDN_BASE}/avatars/${data.discord_user.id}/${data.discord_user.avatar}`)
        .attr('class', "discord_avatar discord_status_" + data.discord_status);
    $(".discord_activities").empty();
    data.activities.forEach(activity => {
        let activityImg = "";
        if (activity.assets && activity.assets.large_image) {
            activityImg = `${DISCORD_CDN_BASE}/app-assets/${activity.application_id}/${activity.assets.large_image}.png`;
        }

        $(".discord_activities").append($("<div>").addClass('discord_activity border').append(
            $("<img>").addClass('discord_activity_img').attr('src', activityImg),
            $("<div>").addClass('discord_activity_info').append(
                $("<span>").addClass("discord_activity_name").text(activity.name),
                $("<span>").addClass('discord_activity_details').text(activity.details || ""),
                $("<span>").addClass('discord_activity_state').text(activity.state || ""),
                $("<span>").addClass('discord_activity_time').attr('data-id', activity.id)
            )
        ));
    });

    if (window.discordInterval) clearInterval(window.discordInterval);
    window.discordInterval = setInterval(() => {
        data.activities.forEach(activity => {
            if (activity.timestamps && activity.timestamps.start) {
                var duration = moment.utc(moment().diff(activity.timestamps.start)).format("H:mm:ss");
                $(`.discord_activity_time[data-id='${activity.id}']`).html(duration);
            }
        });
    }, 1000);
}

function initApp(config) {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'light') {
        $('body').addClass('light-mode');
        $('.toggle_theme .fa-solid').removeClass('fa-moon').addClass('fa-sun rotate');
    }

    $('.toggle_theme').click(() => {
        const body = $('body');
        body.toggleClass('light-mode');
        const isLight = body.hasClass('light-mode');
        localStorage.setItem('theme', isLight ? 'light' : 'dark');
        $('.toggle_theme .fa-solid').toggleClass('fa-sun fa-moon rotate');
    });

    $('.page_lang').click(() => {
        jQuery.getJSON(config.changeLangUrl, (data) => {
            document.cookie = 'lang=' + data.new;
            location.reload();
        });
    });

    if (typeof lanyard !== 'undefined' && config.discordId) {
        lanyard({
            userId: config.discordId,
            socket: true,
            onPresenceUpdate: update_discord_data
        });
    }

    setInterval(() => {
        $('.local_date').html(moment().utcOffset(3).format("dddd, MMMM Do YYYY"));
        $('.local_time').html(moment().utcOffset(3).format("H:mm:ss"));
    }, 500);
}
