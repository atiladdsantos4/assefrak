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
    const mostrarDiagnosticos = false;//changes to true to show logs
    //console.log('PARTICIPANTE:', tipoParticipante);
    //console.log('ATENDIMENTO:', dados?.ate_id);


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
    const [webrtcDebug, setWebrtcDebug] = useState([]);


    const videoRef = useRef(null);
    const streamRef = useRef(null);

    const remoteStreamRef = useRef(null);
    const peerConnectionRef = useRef(null);
    const candidatosPendentesRef = useRef([]);

    // console.log('ROLE:', tipoParticipante);
    // console.log('STATUS:', statusAtendimento);
    // console.log('PARTICIPANDO:', participando);

    const registrarDiagnostico = (mensagem) => {
    const registro = `${new Date().toLocaleTimeString()} - ${mensagem}`;

        console.info('[WebRTC]', registro);

        setWebrtcDebug(prev => [
            ...prev.slice(-9),
            registro
        ]);
    };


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

            registrarDiagnostico(`OFFER RECEIVED: ${sinal?.type}`);

            try {
                const peer = criarPeerConnection();

                registrarDiagnostico('PEER CREATED');

                const sdp = sinal?.sdp;

                if (typeof sdp !== 'string' || !sdp.length) {
                    throw new Error('Offer SDP is missing or invalid');
                }

                // Inspect SDP structure
                const linhasSdp = sdp.split(/\r\n|\n|\r/);

                const totalCRLF = (sdp.match(/\r\n/g) || []).length;
                const totalLF = (sdp.match(/\n/g) || []).length;
                const totalCR = (sdp.match(/\r/g) || []).length;

                const apenasLF = totalLF - totalCRLF;
                const apenasCR = totalCR - totalCRLF;

                const invalidas = linhasSdp
                    .map((linha, index) => ({ linha, index }))
                    .filter(({ linha }) =>
                        linha.length > 0 && !/^[a-z]=/.test(linha)
                    );

                const linhasMidia = linhasSdp.filter(
                    linha => linha.startsWith('m=')
                );

                const codecs = linhasSdp
                    .filter(linha => linha.startsWith('a=rtpmap:'))
                    .map(linha => linha.substring(2));

                registrarDiagnostico(`SDP LENGTH: ${sdp.length}`);
                registrarDiagnostico(`SDP LINES: ${linhasSdp.length}`);
                registrarDiagnostico(`INVALID LINES: ${invalidas.length}`);

                registrarDiagnostico(
                    `LINE ENDINGS: CRLF ${totalCRLF}, LF ${apenasLF}, CR ${apenasCR}`
                );

                registrarDiagnostico(
                    `FIRST LINE: ${JSON.stringify(linhasSdp[0])}`
                );

                registrarDiagnostico(
                    `MEDIA: ${linhasMidia.join(' | ')}`
                );

                console.log('IPHONE - SDP INSPECTION:', {
                    type: sinal.type,
                    length: sdp.length,
                    totalLines: linhasSdp.length,
                    invalidLines: invalidas,
                    lineEndings: {
                        crlf: totalCRLF,
                        lfOnly: apenasLF,
                        crOnly: apenasCR
                    },
                    mediaLines: linhasMidia,
                    codecs
                });

                // Create the session description separately
                // Ensure the SDP ends with CRLF
                const sdpFinal = sdp.endsWith('\r\n')
                    ? sdp
                    : `${sdp}\r\n`;

                registrarDiagnostico(
                    `SDP FINAL CRLF: ${sdpFinal.endsWith('\r\n')}`
                );

                registrarDiagnostico('SETTING REMOTE DESCRIPTION');

                await peer.setRemoteDescription({
                    type: sinal.type,
                    sdp: sdpFinal
                });

                registrarDiagnostico(
                    `REMOTE DESCRIPTION SET: ${peer.signalingState}`
                );


                // Process pending candidates
                const totalCandidatos = candidatosPendentesRef.current.length;

                registrarDiagnostico(
                    `PROCESSING ${totalCandidatos} PENDING CANDIDATES`
                );

                for (const candidate of candidatosPendentesRef.current) {
                    await peer.addIceCandidate(
                        new RTCIceCandidate(candidate)
                    );
                }

                candidatosPendentesRef.current = [];

                registrarDiagnostico('PENDING CANDIDATES PROCESSED');

                // Create answer
                const answer = await peer.createAnswer();

                registrarDiagnostico(`ANSWER CREATED: ${answer.type}`);

                await peer.setLocalDescription(answer);

                registrarDiagnostico(
                    `LOCAL DESCRIPTION SET: ${peer.signalingState}`
                );

                await enviarSinalWebRTC('answer', answer);

                registrarDiagnostico('ANSWER SEND FUNCTION RETURNED');

            } catch (error) {

                registrarDiagnostico(
                    `ERROR: ${error.name}: ${error.message}`
                );

                console.error('IPHONE - OFFER PROCESSING FAILED:', error);

                throw error;
            }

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

    // FINISH ATTENDANCE
    const finalizarAtendimento = async () => {

        if (tipoParticipante !== 'colaborador') {
            return;
        }

        const confirmar = window.confirm(
            'Deseja realmente encerrar este atendimento?'
        );

        if (!confirmar) {
            return;
        }

        try {
            const response = await axios.post(
                `/api/atendimento/${dados.ate_id}/finalizar`
            );

            console.log('ATENDIMENTO FINALIZADO:', response.data);

        } catch (error) {
            console.error(
                'ERRO AO FINALIZAR ATENDIMENTO:',
                error.response?.data || error
            );

            setMediaError(
                error.response?.data?.mensagem ||
                'Não foi possível finalizar o atendimento.'
            );
        }
    };

    // REVERB - ATTENDANCE SYNCHRONIZATION
        // REVERB - ATTENDANCE SYNCHRONIZATION
    useEffect(() => {

        if (!open || !dados?.ate_id || dados?.conviteErro) return;

        const channelName = `atendimento.${dados.ate_id}`;

        echo.channel(channelName)
            .listen('.AtendimentoIniciado', (event) => {
                console.log('REVERB - ATENDIMENTO INICIADO:', event);
                setStatusAtendimento(event.ate_status);
            })
            .listen('.AtendimentoFinalizado', (event) => {

                if (String(event.ate_id) !== String(dados?.ate_id)) {
                    return;
                }

                registrarDiagnostico(
                    `ATTENDANCE FINISHED: ${event.ate_status}`
                );

                setStatusAtendimento(event.ate_status);

                stopMedia();

                close(false);
            })
            .listen('.WebRTCSignal', (event) => {

                const participanteSinal = event.dados?.tipoParticipante;

                if (event.tipo !== 'candidate') {
                    registrarDiagnostico(
                        `SIGNAL RECEIVED: ${event.tipo} FROM ${participanteSinal ?? 'unknown'}`
                    );
                }

                if (participanteSinal === tipoParticipante) {
                    return;
                }

                if (event.tipo !== 'candidate') {
                    registrarDiagnostico(`PROCESSING SIGNAL: ${event.tipo}`);
                }

                processarSinalWebRTC(event).catch(error => {
                    registrarDiagnostico(
                        `SIGNAL HANDLER ERROR: ${error.name}: ${error.message}`
                    );

                    console.error('WEBRTC SIGNAL ERROR:', error);
                });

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

        // WEBRTC DIAGNOSTICS
        peer.oniceconnectionstatechange = () => {
            console.log('ICE STATE:', peer.iceConnectionState);
        };

        peer.onconnectionstatechange = () => {
            console.log('PEER STATE:', peer.connectionState);
        };

        peer.onsignalingstatechange = () => {
            console.log('SIGNAL STATE:', peer.signalingState);
        };

        peer.onicecandidateerror = (event) => {
            console.error('ICE CANDIDATE ERROR:', {
                url: event.url,
                errorCode: event.errorCode,
                errorText: event.errorText
            });
        };

        // LOCAL AUDIO AND VIDEO TRACKS
        streamRef.current?.getTracks().forEach(track => {
            peer.addTrack(track, streamRef.current);
        });

        // RECEIVE REMOTE AUDIO AND VIDEO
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

            // MONITOR REMOTE VIDEO
            if (event.track.kind === 'video') {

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

                if (
                    !event.track.muted &&
                    event.track.readyState === 'live'
                ) {
                    setRemoteVideoReady(true);
                }
            }

            // ATTACH REMOTE STREAM
            if (remoteVideoRef.current) {

                remoteVideoRef.current.srcObject = remoteStream;

                remoteVideoRef.current.play()
                    .then(() => {
                        console.log('REMOTE VIDEO PLAYING');
                    })
                    .catch(error => {
                        console.error('REMOTE PLAYBACK ERROR:', error);
                    });
            }
        };

        // SEND ICE CANDIDATES THROUGH LARAVEL / REVERB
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
                            }}
                            onEmptied={() => {
                                setRemoteVideoReady(false);
                            }}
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
                        onClick={
                            tipoParticipante === 'colaborador'
                                ? finalizarAtendimento
                                : () => {
                                    stopMedia();
                                    close(false);
                                }
                        }
                    >
                        <i className="bi bi-telephone-x-fill"></i>
                        <span>
                            {tipoParticipante === 'colaborador'
                                ? 'Encerrar atendimento'
                                : 'Sair da chamada'}
                        </span>
                    </button>

                </div>

                {mediaError && (
                    <p className="text-danger text-center mt-3">
                        {mediaError}
                    </p>
                )}

                {mostrarDiagnosticos && tipoParticipante === 'acolhido' && (
                    <div
                        className="mt-3 p-3 rounded"
                        style={{
                            backgroundColor: '#171717',
                            color: '#ffffff',
                            maxHeight: '180px',
                            overflowY: 'auto',
                            fontSize: '12px'
                        }}
                    >
                        <div className="fw-bold mb-2">
                            <i className="bi bi-bug me-2"></i>
                            WebRTC Diagnostics
                        </div>

                        {webrtcDebug.length === 0 ? (
                            <div>Waiting for WebRTC offer...</div>
                        ) : (
                            webrtcDebug.map((message, index) => (
                                <div key={index} className="mb-1">
                                    {message}
                                </div>
                            ))
                        )}
                    </div>
                )}

            </CModalBody>
        </CModal>
    );
};
