let socket;
let currentUser = null;
let currentChannel = 'spidi_chat';

const app = {
    async login() {
        const username = document.getElementById('user-in').value;
        const password = document.getElementById('pass-in').value;
        const emoji = document.getElementById('emoji-in').value;

        const res = await fetch('/api/auth/register', {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({ username, password, emoji, theme: 'neon', device: 'PC' })
        });

        const data = await res.json();
        if (data.id) {
            this.start(data);
        }
    },

    start(user) {
        currentUser = user;
        document.getElementById('auth-box').classList.add('hidden');
        document.getElementById('main-ui').classList.remove('hidden');
        if (user.role === 'admin') document.getElementById('admin-panel').classList.remove('hidden');
        
        this.initSocket();
    },

    initSocket() {
        socket = new WebSocket(`wss://https://wintozo-messenger.onrender.com/`);
        socket.onopen = () => {
            socket.send(JSON.stringify({ type: 'auth', role: currentUser.role, channel: currentChannel }));
        };
        socket.onmessage = (e) => {
            const msg = JSON.parse(e.data);
            if (msg.type === 'new_msg') {
                const item = document.createElement('div');
                item.innerHTML = `<b>${msg.data.from}:</b> ${msg.data.text} <small>(${msg.data.channel})</small>`;
                document.getElementById('chat-msgs').appendChild(item);
            }
        };
    },

    send() {
        const text = document.getElementById('msg-input').value;
        socket.send(JSON.stringify({
            type: 'msg',
            from: currentUser.username,
            text: text,
            channel: currentChannel
        }));
        document.getElementById('msg-input').value = "";
    },

    setChannel(ch) {
        currentChannel = ch;
        document.getElementById('chat-msgs').innerHTML = `--- Канал ${ch} ---`;
        socket.send(JSON.stringify({ type: 'auth', role: currentUser.role, channel: ch }));
    }
};