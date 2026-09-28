// Advanced Video Creator with Multiple Options
class VideoCreator {
    constructor() {
        this.currentProject = null;
        this.recorder = null;
        this.recordedChunks = [];
    }

    // Option 1: Screen Recording + Voiceover
    async recordScreenWithVoice(script) {
        try {
            const stream = await navigator.mediaDevices.getDisplayMedia({
                video: { mediaSource: 'screen' },
                audio: true
            });

            this.recorder = new MediaRecorder(stream, {
                mimeType: 'video/webm;codecs=vp9'
            });

            this.recordedChunks = [];

            this.recorder.ondataavailable = (event) => {
                if (event.data.size > 0) {
                    this.recordedChunks.push(event.data);
                }
            };

            this.recorder.onstop = () => {
                const blob = new Blob(this.recordedChunks, {
                    type: 'video/webm'
                });
                this.downloadVideoFile(blob, 'screen-recording.webm');
                stream.getTracks().forEach(track => track.stop());
            };

            this.recorder.start();
            
            return {
                success: true,
                message: 'Recording started! Click stop when done.'
            };

        } catch (error) {
            console.error('Screen recording error:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    stopRecording() {
        if (this.recorder && this.recorder.state !== 'inactive') {
            this.recorder.stop();
            return { success: true, message: 'Recording stopped!' };
        }
        return { success: false, error: 'No active recording' };
    }

    // Option 2: Text-to-Speech Video
    async createTextToSpeechVideo(script, options = {}) {
        const {
            voice = 'en-US',
            speed = 1.0,
            backgroundImage = null,
            music = null
        } = options;

        // Create canvas for video
        const canvas = document.createElement('canvas');
        canvas.width = 1920;
        canvas.height = 1080;
        const ctx = canvas.getContext('2d');

        // Generate audio from script
        const audioBlob = await this.generateAudio(script, voice, speed);

        // Create video with canvas + audio
        const videoBlob = await this.combineCanvasAndAudio(canvas, audioBlob, script);

        return {
            success: true,
            blob: videoBlob,
            filename: 'tts-video.mp4'
        };
    }

    // Option 3: Slideshow from Images
    async createSlideshow(images, script, duration = 5) {
        const canvas = document.createElement('canvas');
        canvas.width = 1920;
        canvas.height = 1080;
        const ctx = canvas.getContext('2d');

        const frames = [];
        
        for (let i = 0; i < images.length; i++) {
            const img = await this.loadImage(images[i]);
            
            // Draw image on canvas
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            
            // Add text overlay
            ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
            ctx.fillRect(0, canvas.height - 200, canvas.width, 200);
            
            ctx.fillStyle = 'white';
            ctx.font = 'bold 48px Arial';
            ctx.textAlign = 'center';
            ctx.fillText(script.split('\n')[i] || '', canvas.width / 2, canvas.height - 100);
            
            // Capture frame
            const frameData = canvas.toDataURL('image/jpeg');
            frames.push(frameData);
        }

        return {
            success: true,
            frames: frames,
            message: 'Slideshow created! Download individual frames or combine into video.'
        };
    }

    // Option 4: Use AI Video Service (D-ID, Synthesia, etc.)
    async generateAIVideo(script, options = {}) {
        const {
            service = 'did', // 'did', 'synthesia', 'pictory'
            avatar = 'default',
            voice = 'en-US-male',
            apiKey = ''
        } = options;

        if (service === 'did') {
            return await this.generateDIDVideo(script, avatar, voice, apiKey);
        } else if (service === 'synthesia') {
            return await this.generateSynthesiaVideo(script, avatar, apiKey);
        } else if (service === 'pictory') {
            return await this.generatePictoryVideo(script, apiKey);
        }
    }

    // D-ID API Integration
    async generateDIDVideo(script, avatar, voice, apiKey) {
        try {
            const response = await fetch('https://api.d-id.com/talks', {
                method: 'POST',
                headers: {
                    'Authorization': `Basic ${btoa(apiKey)}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    script: {
                        type: 'text',
                        input: script,
                        provider: {
                            type: 'microsoft',
                            voice_id: voice
                        }
                    },
                    source_url: avatar || 'https://create-images-results.d-id.com/default_presenter.jpg',
                    config: {
                        stitch: true
                    }
                })
            });

            const data = await response.json();
            
            // Poll for video completion
            const videoUrl = await this.pollDIDStatus(data.id, apiKey);
            
            return {
                success: true,
                videoUrl: videoUrl,
                id: data.id
            };

        } catch (error) {
            return {
                success: false,
                error: error.message
            };
        }
    }

    async pollDIDStatus(id, apiKey, maxAttempts = 60) {
        for (let i = 0; i < maxAttempts; i++) {
            const response = await fetch(`https://api.d-id.com/talks/${id}`, {
                headers: {
                    'Authorization': `Basic ${btoa(apiKey)}`
                }
            });

            const data = await response.json();

            if (data.status === 'done') {
                return data.result_url;
            } else if (data.status === 'error') {
                throw new Error('Video generation failed');
            }

            // Wait 2 seconds before next poll
            await new Promise(resolve => setTimeout(resolve, 2000));
        }

        throw new Error('Video generation timeout');
    }

    // Helper: Generate audio using Web Speech API
    async generateAudio(text, voice, speed) {
        return new Promise((resolve, reject) => {
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.voice = speechSynthesis.getVoices().find(v => v.lang.includes(voice));
            utterance.rate = speed;

            // Record audio
            const audioContext = new AudioContext();
            const dest = audioContext.createMediaStreamDestination();
            const recorder = new MediaRecorder(dest.stream);
            const chunks = [];

            recorder.ondataavailable = (e) => chunks.push(e.data);
            recorder.onstop = () => {
                const blob = new Blob(chunks, { type: 'audio/webm' });
                resolve(blob);
            };

            recorder.start();
            speechSynthesis.speak(utterance);

            utterance.onend = () => {
                recorder.stop();
            };

            utterance.onerror = reject;
        });
    }

    // Helper: Load image
    loadImage(src) {
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.crossOrigin = 'anonymous';
            img.onload = () => resolve(img);
            img.onerror = reject;
            img.src = src;
        });
    }

    // Download video file
    downloadVideoFile(blob, filename) {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.click();
        URL.revokeObjectURL(url);
    }

    // Convert video to different formats
    async convertVideo(blob, targetFormat = 'mp4') {
        // This would need a conversion service or library
        // For now, return original blob
        return blob;
    }
}

const videoCreator = new VideoCreator();
