let currentDate = new Date();
let events = {
    '2025-08-08': [
        {
            id: 1,
            time: '09:00',
            title: 'Guarda-roupa 6 portas',
            client: 'Maria Silva',
            phone: '(11) 99999-9999',
            type: 'Guarda-roupa',
            status: 'agendado',
            address: 'Rua das Flores, 123',
            value: 250.00
        },
        {
            id: 2,
            time: '14:00',
            title: 'Cozinha Completa',
            client: 'João Santos',
            phone: '(11) 88888-8888',
            type: 'Cozinha',
            status: 'em-andamento',
            address: 'Av. Principal, 456',
            value: 500.00
        }
    ],
    '2025-08-10': [
        {
            id: 3,
            time: '10:00',
            title: 'Estante de Livros',
            client: 'Ana Costa',
            phone: '(11) 77777-7777',
            type: 'Estante',
            status: 'agendado',
            address: 'Rua da Paz, 789',
            value: 150.00
        }
    ]
};

function formatDate(date) {
    return date.getFullYear() + '-' +
           String(date.getMonth() + 1).padStart(2, '0') + '-' +
           String(date.getDate()).padStart(2, '0');
}

function renderCalendar() {
    const calendar = document.getElementById('calendar');
    const monthYear = document.getElementById('monthYear');
    
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    
    const monthNames = [
        'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
        'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
    ];
    
    monthYear.textContent = `${monthNames[month]} ${year}`;
    
    // Remove dias existentes
    const existingDays = calendar.querySelectorAll('.day-cell');
    existingDays.forEach(day => day.remove());
    
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startDate = new Date(firstDay);
    startDate.setDate(startDate.getDate() - firstDay.getDay());
    
    const today = new Date();
    const todayStr = formatDate(today);
    
    for (let i = 0; i < 42; i++) {
        const cellDate = new Date(startDate);
        cellDate.setDate(startDate.getDate() + i);
        
        const dateStr = formatDate(cellDate);
        const dayCell = document.createElement('div');
        dayCell.className = 'day-cell';
        
        if (cellDate.getMonth() !== month) {
            dayCell.classList.add('other-month');
        }
        
        if (dateStr === todayStr) {
            dayCell.classList.add('today');
        }
        
        if (events[dateStr]) {
            dayCell.classList.add('has-events');
        }
        
        dayCell.innerHTML = `
            <div class="day-number">${cellDate.getDate()}</div>
            ${events[dateStr] ? events[dateStr].map(event =>
                `<div class="event-dot ${event.status}"></div>`
            ).join('') : ''}
        `;
        
        dayCell.addEventListener('click', () => showDayEvents(dateStr));
        calendar.appendChild(dayCell);
    }
    
    updateTodayEvents();
}

function changeMonth(delta) {
    currentDate.setMonth(currentDate.getMonth() + delta);
    renderCalendar();
}

function openModal() {
    document.getElementById('eventModal').style.display = 'block';
    document.getElementById('eventDate').value = formatDate(new Date());
}

function closeModal() {
    document.getElementById('eventModal').style.display = 'none';
    document.getElementById('eventModal').querySelector('form').reset();
}

function addEvent(e) {
    e.preventDefault();
    
    const formData = {
        client: document.getElementById('clientName').value,
        phone: document.getElementById('clientPhone').value,
        date: document.getElementById('eventDate').value,
        time: document.getElementById('eventTime').value,
        type: document.getElementById('furnitureType').value,
        address: document.getElementById('address').value,
        notes: document.getElementById('notes').value,
        value: parseFloat(document.getElementById('estimatedValue').value || 0)
    };
    
    const newEvent = {
        id: Date.now(),
        time: formData.time,
        title: formData.type,
        client: formData.client,
        phone: formData.phone,
        type: formData.type,
        status: 'agendado',
        address: formData.address,
        notes: formData.notes,
        value: formData.value
    };
    
    if (!events[formData.date]) {
        events[formData.date] = [];
    }
    
    events[formData.date].push(newEvent);
    events[formData.date].sort((a, b) => a.time.localeCompare(b.time));
    
    closeModal();
    renderCalendar();
    
    // Animação de sucesso
    showNotification('Agendamento criado com sucesso!', 'success');
}

function updateTodayEvents() {
    const today = formatDate(new Date());
    const todayEvents = events[today] || [];
    const container = document.getElementById('todayEvents');
    
    if (todayEvents.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: #666; font-style: italic;">Nenhum agendamento para hoje</p>';
        return;
    }
    
    container.innerHTML = todayEvents.map(event => `
        <div class="event-item ${event.status}">
            <div class="event-time">${event.time}</div>
            <div class="event-title">${event.title}</div>
            <div class="event-client">Cliente: ${event.client}</div>
            <span class="status-badge status-${event.status}">${getStatusLabel(event.status)}</span>
        </div>
    `).join('');
}

function getStatusLabel(status) {
    const labels = {
        'agendado': 'Agendado',
        'em-andamento': 'Em Andamento',
        'concluido': 'Concluído',
        'cancelado': 'Cancelado'
    };
    return labels[status] || status;
}

function showDayEvents(date) {
    const dayEvents = events[date] || [];
    if (dayEvents.length === 0) return;
    
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.style.display = 'block';
    
    modal.innerHTML = `
        <div class="modal-content">
            <span class="close" onclick="this.parentElement.parentElement.remove()">&times;</span>
            <h2>📅 Agendamentos - ${new Date(date).toLocaleDateString('pt-BR')}</h2>
            <div style="max-height: 400px; overflow-y: auto;">
                ${dayEvents.map(event => `
                    <div class="event-item ${event.status}" style="margin-bottom: 15px;">
                        <div class="event-time">${event.time}</div>
                        <div class="event-title">${event.title}</div>
                        <div class="event-client"><strong>Cliente:</strong> ${event.client}</div>
                        <div class="event-client"><strong>Telefone:</strong> ${event.phone}</div>
                        <div class="event-client"><strong>Endereço:</strong> ${event.address}</div>
                        ${event.notes ? `<div class="event-client"><strong>Observações:</strong> ${event.notes}</div>` : ''}
                        <div class="event-client"><strong>Valor:</strong> R$ ${event.value.toFixed(2)}</div>
                        <span class="status-badge status-${event.status}">${getStatusLabel(event.status)}</span>
                    </div>
                `).join('')}
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
}

function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'success' ? '#4caf50' : '#2196f3'};
        color: white;
        padding: 15px 20px;
        border-radius: 8px;
        z-index: 1001;
        animation: slideInRight 0.3s ease;
        box-shadow: 0 4px 12px rgba(0,0,0,0.2);
    `;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease forwards';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Event listeners
window.addEventListener('click', (e) => {
    const modal = document.getElementById('eventModal');
    if (e.target === modal) {
        closeModal();
    }
});

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        closeModal();
    }
});

// Inicializar calendário
renderCalendar();