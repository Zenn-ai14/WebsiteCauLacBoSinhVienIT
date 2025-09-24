import { updateEventStatus } from './eventStatusUtils.js';

// Update event statuses every minute
const startEventStatusScheduler = () => {
    // Update immediately when server starts
    updateEventStatus();
    
    // Then update every minute
    setInterval(async () => {
        try {
            await updateEventStatus();
        } catch (error) {
            console.error('Error updating event statuses:', error);
        }
    }, 60000); // 60000 ms = 1 minute
};

export default startEventStatusScheduler;
