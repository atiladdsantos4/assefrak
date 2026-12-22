import React, { useRef, useState, useEffect } from 'react';
import axios from 'axios';
import echo from '../../echo';
import {
    CModal,
    CModalBody,
    CModalHeader,
    CModalTitle
} from '@coreui/react';

export const ModalEntrevista = (props) => {

    const { open, close, dados, conviteErro } = props;

    const tipoParticipante = dados?.tipoParticipante;
    console.log('PARTICIPANTE:', tipoParticipante);
    console.log('ATENDIMENTO:', dados?.ate_id);


    // Audio monitor
    const audioContextRef = useRef(null);
    const analyserRef = useRef(null);
    const animationRef = useRef(null);
    const remoteVideoRef = useRef(null);

    const [micActive, setMicActive] = useState(false);
    const [cameraActive, setCameraActive] = useState(false);
    const [mediaError, setMediaError] = useState('');
    const [audioLevel, setAudioLevel] = useState(0);
    const [statusAtendimento, setStatusAtendimento] = useState(
        dados?.ate_status ?? 'created'
    );
    const [participando, setParticipando] = useState(false);
    const [remoteVideoReady, setRemoteVideoReady] = useState(false);


    const videoRef = useRef(null);
    const streamRef = useRef(null);

    const remoteStreamRef = useRef(null);
    const peerConnectionRef = useRef(null);
    const candidatosPendentesRef = useRef([]);

    console.log('ROLE:', tipoParticipante);
    console.log('STATUS:', statusAtendimento);
    console.log('PARTICIPANDO:', participando);


    // AUDIO MONITOR
    const stopAudioMonitor = () => {

        if (animationRef.current) {
            cancelAnimationFrame(animationRef.current);
            animationRef.current = null;
        }

        if (audioContextRef.current) {
            audioContextRef.current.close().catch(console.error);
            audioContextRef.current = null;
        }

        analyserRef.current = null;
        setAudioLevel(0);
    };

    const processarSinalWebRTC = async (event) => {

        const { tipo, dados: sinal } = event;

        if (tipo === 'ready' && tipoParticipante === 'colaborador') {

            if (!streamRef.current) {
                await obterMidiaLocal();
            }

            if (peerConnectionRef.current) {
                return;
            }

            const peer = criarPeerConnection();

            const offer = await peer.createOffer();
            await peer.setLocalDescription(offer);

            await enviarSinalWebRTC('offer', offer);

            return;
        }

        if (tipo === 'offer' && tipoParticipante === 'acolhido') {

            const peer = criarPeerConnection();

            await peer.setRemoteDescription(
                new RTCSessionDescription(sinal)
            );

            // Process candidates received before the offer
            for (const candidate of candidatosPendentesRef.current) {
                await peer.addIceCandidate(
                    new RTCIceCandidate(candidate)
                );
            }

            candidatosPendentesRef.current = [];

            const answer = await peer.createAnswer();
            await peer.setLocalDescription(answer);

            await enviarSinalWebRTC('answer', answer);

            return;
        }

        if (tipo === 'answer' && tipoParticipante === 'colaborador') {

            const peer = peerConnectionRef.current;

            await peer.setRemoteDescription(
                new RTCSessionDescription(sinal)
            );

            // Process candidates received before the answer
            for (const candidate of candidatosPendentesRef.current) {
                await peer.addIceCandidate(
                    new RTCIceCandidate(candidate)
                );
            }

            candidatosPendentesRef.current = [];

            return;
        }

        if (tipo === 'candidate') {

            const peer = peerConnectionRef.current;

            if (peer?.remoteDescription) {
                await peer.addIceCandidate(
                    new RTCIceCandidate(sinal)
                );
            } else {
                candidatosPendentesRef.current.push(sinal);
            }
        }
    };

    const startAudioMonitor = async (stream) => {

        stopAudioMonitor();

        const audioTrack = stream.getAudioTracks()[0];

        if (!audioTrack || !audioTrack.enabled) return;

        try {

            const audioContext = new AudioContext();

            if (audioContext.state === 'suspended') {
                await audioContext.resume();
            }

            const source = audioContext.createMediaStreamSource(stream);
            const analyser = audioContext.createAnalyser();

            analyser.fftSize = 2048;
            analyser.smoothingTimeConstant = 0.5;

            source.connect(analyser);

            audioContextRef.current = audioContext;
            analyserRef.current = analyser;

            const data = new Uint8Array(analyser.fftSize);

            const measureAudio = () => {

                if (!analyserRef.current) return;

                analyser.getByteTimeDomainData(data);

                let sum = 0;

                for (const value of data) {
                    const normalized = (value - 128) / 128;
                    sum += normalized * normalized;
                }

                const rms = Math.sqrt(sum / data.length);
                const level = Math.min(255, Math.round(rms * 500));

                setAudioLevel(level);

                animationRef.current = requestAnimationFrame(measureAudio);
            };

            measureAudio();

        } catch (error) {
            console.error('Audio monitor error:', error);
        }
    };

    // START ATTENDANCE
    const iniciarAtendimento = async () => {
        try {
            const response = await axios.post(
                `/api/atendimento/${dados.ate_id}/iniciar`
            );

            console.log('ATENDIMENTO INICIADO:', response.data);

            await obterMidiaLocal();

        } catch (error) {
            console.error('ERRO AO INICIAR:', error.response?.data || error);
            setMediaError(
                'Não foi possível iniciar o atendimento ou acessar a câmera e o microfone.'
            );
        }
    };
    // REVERB - ATTENDANCE SYNCHRONIZATION
    useEffect(() => {

        if (!open || !dados?.ate_id || dados?.conviteErro) return;

        const channelName = `atendimento.${dados.ate_id}`;

        echo.channel(channelName)
            .listen('.AtendimentoIniciado', (event) => {
                console.log('REVERB - ATENDIMENTO INICIADO:', event);
                setStatusAtendimento(event.ate_status);
            })
            .listen('.WebRTCSignal', (event) => {

                console.log('WEBRTC - SIGNAL RECEIVED:', event);

                // Ignore signals sent by this participant
                if (event.dados?.tipoParticipante === tipoParticipante) {
                    return;
                }

                processarSinalWebRTC(event).catch(console.error);

            });

        return () => {
            echo.leaveChannel(channelName);
        };

    }, [open, dados?.ate_id, dados?.conviteErro, tipoParticipante]);

    useEffect(() => {
        setStatusAtendimento(dados?.ate_status ?? 'created');
    }, [dados?.ate_id, dados?.ate_status]);

    // ATTACH VIDEO STREAM
    useEffect(() => {

        const video = videoRef.current;
        const stream = streamRef.current;

        if (!video || !stream) return;

        if (video.srcObject !== stream) {
            video.srcObject = stream;
        }

        video.play().catch(error => {
            if (error.name !== 'AbortError') {
                console.error('Video playback error:', error);
            }
        });

    }, [cameraActive, participando]);

    useEffect(() => {
        remoteStreamRef.current = new MediaStream();

        if (remoteVideoRef.current) {
            remoteVideoRef.current.srcObject = remoteStreamRef.current;
        }

        return () => {
            remoteStreamRef.current?.getTracks().forEach(track => track.stop());
            remoteStreamRef.current = null;
        };
    }, []);

    // STOP ALL MEDIA
    const stopMedia = () => {

        peerConnectionRef.current?.close();
        peerConnectionRef.current = null;

        candidatosPendentesRef.current = [];

        remoteStreamRef.current?.getTracks().forEach(track => track.stop());

        if (remoteVideoRef.current) {
            remoteVideoRef.current.srcObject = null;
        }

        remoteStreamRef.current = null;

        stopAudioMonitor();

        streamRef.current?.getTracks().forEach(track => track.stop());
        streamRef.current = null;

        if (videoRef.current) {
            videoRef.current.srcObject = null;
        }

        setMicActive(false);
        setCameraActive(false);
        setParticipando(false);
        setRemoteVideoReady(false);
    };
    // MICROPHONE
    const toggleMicrophone = async () => {

        try {

            let audioTrack = streamRef.current?.getAudioTracks()[0];

            if (audioTrack) {

                if (audioTrack.enabled) {

                    audioTrack.enabled = false;
                    stopAudioMonitor();
                    setMicActive(false);

                } else {

                    audioTrack.enabled = true;

                    await startAudioMonitor(streamRef.current);
                    setMicActive(true);
                }

                return;
            }

            const audioStream = await navigator.mediaDevices.getUserMedia({
                audio: true,
                video: false
            });

            audioTrack = audioStream.getAudioTracks()[0];

            if (!streamRef.current) {
                streamRef.current = new MediaStream();
            }

            streamRef.current.addTrack(audioTrack);

            await startAudioMonitor(audioStream);

            setMicActive(true);
            setMediaError('');

        } catch (error) {
            console.error('Microphone error:', error);
            setMediaError('Não foi possível acessar o microfone.');
        }
    };

    // CAMERA
    const toggleCamera = async () => {

        try {

            let videoTrack = streamRef.current?.getVideoTracks()[0];

            if (videoTrack) {

                videoTrack.enabled = !videoTrack.enabled;
                setCameraActive(videoTrack.enabled);

                return;
            }

            const videoStream = await navigator.mediaDevices.getUserMedia({
                audio: false,
                video: true
            });

            videoTrack = videoStream.getVideoTracks()[0];

            if (!streamRef.current) {
                streamRef.current = new MediaStream();
            }

            streamRef.current.addTrack(videoTrack);

            if (videoRef.current) {
                videoRef.current.srcObject = streamRef.current;
                await videoRef.current.play();
            }

            setCameraActive(true);
            setMediaError('');

        } catch (error) {
            console.error('Camera error:', error);
            setMediaError('Não foi possível acessar a câmera.');
        }
    };

    const obterMidiaLocal = async () => {
        setMediaError('');

        const stream = await navigator.mediaDevices.getUserMedia({
            audio: true,
            video: true
        });

        streamRef.current = stream;

        if (videoRef.current) {
            videoRef.current.srcObject = stream;
            await videoRef.current.play();
        }

        await startAudioMonitor(stream);

        setMicActive(true);
        setCameraActive(true);
        setParticipando(true);

        return stream;
    };

    const enviarSinalWebRTC = async (tipo, conteudo = {}) => {
        try {
            await axios.post(
                `/api/atendimento/${dados.ate_id}/signal`,
                {
                    tipo,
                    dados: {
                        ...conteudo,
                        tipoParticipante
                    }
                }
            );
        } catch (error) {
            console.error(
                'ERRO AO ENVIAR SINAL WEBRTC:',
                error.response?.data || error
            );
        }
    };

    const criarPeerConnection = () => {

    const peer = new RTCPeerConnection({
        iceServers: [
            {
                urls: 'stun:stun.l.google.com:19302'
            }
        ]
    });

    peerConnectionRef.current = peer;
    // WEBRTC CONNECTION DIAGNOSTICS
    peer.oniceconnectionstatechange = () => {
        console.log('ICE STATE:', peer.iceConnectionState);
    };

    peer.onconnectionstatechange = () => {
        console.log('PEER STATE:', peer.connectionState);
    };

    peer.onsignalingstatechange = () => {
        console.log('SIGNAL STATE:', peer.signalingState);
    };

    // Local audio and video tracks
    streamRef.current?.getTracks().forEach(track => {
        peer.addTrack(track, streamRef.current);
    });

    // Receive remote audio and video
    peer.ontrack = (event) => {
        console.log('REMOTE TRACK:', {
            kind: event.track.kind,
            enabled: event.track.enabled,
            muted: event.track.muted,
            readyState: event.track.readyState
        });

        if (!remoteStreamRef.current) {
            remoteStreamRef.current = new MediaStream();
        }

        const remoteStream = remoteStreamRef.current;

        if (!remoteStream.getTracks().some(
            track => track.id === event.track.id
        )) {
            remoteStream.addTrack(event.track);
        }

        // Track readiness controls the placeholder in React.
        if (event.track.kind === 'video') {
            setRemoteVideoReady(
                event.track.readyState === 'live' && !event.track.muted
            );

            event.track.onunmute = () => {
                console.log('REMOTE VIDEO UNMUTED');
                setRemoteVideoReady(true);
            };

            event.track.onmute = () => {
                console.log('REMOTE VIDEO MUTED');
                setRemoteVideoReady(false);
            };

            event.track.onended = () => {
                console.log('REMOTE VIDEO ENDED');
                setRemoteVideoReady(false);
            };
        }

        const remoteVideo = remoteVideoRef.current;

        if (remoteVideo) {
            if (remoteVideo.srcObject !== remoteStream) {
                remoteVideo.srcObject = remoteStream;
            }

            // Do not mute this element: it carries the remote audio track too.
            remoteVideo.play().catch(error => {
                console.error('REMOTE PLAYBACK ERROR:', error);
            });
        }
    };

    // Send ICE candidates through Laravel/Reverb
    peer.onicecandidate = (event) => {
            if (event.candidate) {
                enviarSinalWebRTC(
                    'candidate',
                    event.candidate.toJSON()
                );
            }
        };

        return peer;
    };

    // PARTICIPATE IN ATTENDANCE
    const participarAtendimento = async () => {
        try {
            await obterMidiaLocal();

            await enviarSinalWebRTC('ready');

        } catch (error) {
            console.error('Participation error:', error);
            setMediaError('Não foi possível acessar o microfone e a câmera. Verifique as permissões do navegador.');
        }
    };
    // const participarAtendimento = async () => {

    //     try {
    //         setMediaError('');

    //         const stream = await navigator.mediaDevices.getUserMedia({
    //             audio: true,
    //             video: true
    //         });

    //         streamRef.current = stream;

    //         if (videoRef.current) {
    //             videoRef.current.srcObject = stream;
    //             await videoRef.current.play();
    //         }

    //         await startAudioMonitor(stream);

    //         setMicActive(true);
    //         setCameraActive(true);
    //         setParticipando(true);

    //     } catch (error) {
    //         console.error('Participation error:', error);
    //         setMediaError('Não foi possível acessar o microfone e a câmera. Verifique as permissões do navegador.');
    //     }
    // };

    // CLEANUP WHEN MODAL CLOSES
    useEffect(() => {

        if (!open) {
            stopMedia();
        }

        return () => {
            stopMedia();
        };

    }, [open]);

    return (
        <CModal
            backdrop="static"
            visible={open}
            onClose={() => {
                stopMedia();
                close(false);
            }}
            size="xl"
            fullscreen="sm-down"
            alignment="center"
            aria-labelledby="ModalEntrevistaLabel"
        >
            <CModalHeader className="video-modal-header">
                <CModalTitle id="ModalEntrevistaLabel">
                    <div>
                        <div>
                            <i className="bi bi-camera-video me-2"></i>
                            Atendimento Virtual ASSEFRAK
                        </div>

                        {dados?.conviteErro ? (
                                        <div className="small mt-2 text-warning">
                                <i className="bi bi-exclamation-triangle me-2"></i>
                                {dados.conviteErro}
                            </div>
                        ) : (
                            <div className="small mt-2">
                                <span className="me-3">
                                    <i className="bi bi-person-circle me-1"></i>
                                    {dados?.ate_nome}
                                </span>

                                <span className="me-3">
                                    <i className="bi bi-hash me-1"></i>
                                    Atendimento: {dados?.ate_id}
                                </span>

                                <span>
                                    <i className="bi bi-clock me-1"></i>
                                    Expira: {dados?.ate_expires_at}
                                </span>
                            </div>
                        )}
                    </div>
                </CModalTitle>
            </CModalHeader>

            <CModalBody className="video-modal-body">

                <div className="video-room">

                    <div className="video-main">

                        <video
                            ref={remoteVideoRef}
                            autoPlay
                            playsInline
                            onPlaying={() => {
                                console.log('REMOTE VIDEO PLAYING');
                                setRemoteVideoReady(true);
                            }}
                            onWaiting={() => {
                                console.log('REMOTE VIDEO WAITING');
                                setRemoteVideoReady(false);
                            }}
                            onEmptied={() => setRemoteVideoReady(false)}
                        />

                        {!remoteVideoReady && (
                            <>
                                <i className="bi bi-person-circle"></i>
                                <h5>
                                    {tipoParticipante === 'colaborador'
                                        ? 'Acolhido'
                                        : 'Colaborador'}
                                </h5>
                            </>
                        )}

                    </div>

                    <div className="video-self">

                        {cameraActive ? (
                            <video
                                ref={videoRef}
                                autoPlay
                                muted
                                playsInline
                            />
                        ) : (
                            <>
                                <i className="bi bi-person-circle"></i>
                                <span>Colaborador</span>
                            </>
                        )}

                    </div>

                </div>

                <div className="video-controls">

                    <button
                        type="button"
                        className={`video-control ${
                            (tipoParticipante === 'colaborador'
                                ? statusAtendimento === 'created'
                                : statusAtendimento === 'started')
                                ? 'participar-active'
                                : ''
                        }`}
                        disabled={
                            tipoParticipante === 'colaborador'
                                ? statusAtendimento !== 'created'
                                : statusAtendimento !== 'started' || participando
                        }
                        onClick={
                            tipoParticipante === 'colaborador'
                                ? iniciarAtendimento
                                : participarAtendimento
                        }
                    >
                        <i className="bi bi-camera-video"></i>
                        <span>
                            {participando
                                ? 'Participando'
                                : tipoParticipante === 'colaborador'
                                    ? 'Iniciar atendimento'
                                    : 'Participar do atendimento'}
                        </span>
                    </button>

                    <button
                        type="button"
                        className={`video-control ${micActive ? 'active' : ''}`}
                        onClick={toggleMicrophone}
                    >
                        <i className={`bi ${micActive ? 'bi-mic-fill' : 'bi-mic-mute-fill'}`}></i>
                        <span>{micActive ? 'Desativar' : 'Microfone'}</span>
                    </button>


                    <div className={`audio-test ${micActive ? 'is-active' : ''}`}>

                        <div className="audio-test-info">
                            <span className="audio-test-label">
                                <i className={`bi ${micActive ? 'bi-mic-fill' : 'bi-mic-mute-fill'}`}></i>
                                Microfone
                            </span>

                            <span className="audio-test-value">
                                {micActive ? `${audioLevel}%` : 'Desativado'}
                            </span>
                        </div>

                        <div className="audio-visualizer">
                            {Array.from({ length: 24 }, (_, index) => {
                                const variation = ((index * 7) % 13) / 13;
                                const height = micActive
                                    ? Math.max(4, audioLevel * (0.35 + variation))
                                    : 4;

                                return (
                                    <span
                                        key={index}
                                        className="audio-bar"
                                        style={{
                                            height: `${Math.min(36, height)}px`,
                                            opacity: micActive ? 0.5 + variation * 0.5 : 0.25
                                        }}
                                    />
                                );
                            })}
                        </div>

                        <span className="audio-test-status">
                            {micActive
                                ? audioLevel > 12 ? 'Captando sua voz...' : 'Aguardando sua voz...'
                                : 'Clique no microfone para iniciar'}
                        </span>

                    </div>


                    <button
                        type="button"
                        className={`video-control ${cameraActive ? 'active' : ''}`}
                        onClick={toggleCamera}
                    >
                        <i className={`bi ${cameraActive ? 'bi-camera-video-fill' : 'bi-camera-video-off-fill'}`}></i>
                        <span>{cameraActive ? 'Desativar câmera' : 'Câmera'}</span>
                    </button>

                    <button
                        type="button"
                        className="video-control video-end"
                        onClick={() => {
                            stopMedia();
                            close(false);
                        }}
                    >
                        <i className="bi bi-telephone-x-fill"></i>
                        <span>Encerrar</span>
                    </button>

                </div>

                {mediaError && (
                    <p className="text-danger text-center mt-3">
                        {mediaError}
                    </p>
                )}

            </CModalBody>
        </CModal>
    );
};
