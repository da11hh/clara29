import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Calendar, Clock, Video, Phone, Users, MapPin, Bell, Loader2, Play, Plus, RefreshCw } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { format, parseISO, isToday, isTomorrow, isYesterday } from 'date-fns';
import { ptBR } from 'date-fns/locale';

const CalendarPage = () => {
  // Buscar eventos do Google Calendar
  const { data: calendarData, isLoading, error, refetch } = useQuery({
    queryKey: ['/api/calendar-events'],
    refetchInterval: 5 * 60 * 1000, // Refresh every 5 minutes
    retry: 1,
    refetchOnWindowFocus: false,
  });

  // Função para formatar data de forma amigável
  const formatEventDate = (dateStr: string): string => {
    try {
      const date = parseISO(dateStr);
      if (isToday(date)) {
        return 'Hoje';
      } else if (isTomorrow(date)) {
        return 'Amanhã';
      } else if (isYesterday(date)) {
        return 'Ontem';
      } else {
        return format(date, "d 'de' MMMM", { locale: ptBR });
      }
    } catch {
      return dateStr;
    }
  };

  // Função para abrir link do Google Meet
  const openMeetLink = (meetLink: string) => {
    if (meetLink) {
      window.open(meetLink, '_blank');
    }
  };

  // Função para gerar link do Google Calendar
  const openGoogleCalendar = () => {
    window.open('https://calendar.google.com/', '_blank');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-luxury p-6 pt-20">
        <div className="container-luxury">
          <div className="flex items-center justify-center h-96">
            <div className="glass-card p-8 rounded-2xl">
              <div className="flex items-center space-x-3">
                <Loader2 className="w-6 h-6 animate-spin text-primary" />
                <span className="text-lg font-semibold text-foreground">Carregando calendário...</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const events = calendarData?.data || [];
  const hasEvents = events.length > 0;

  return (
    <div className="min-h-screen bg-luxury p-6 pt-20">
      <div className="container-luxury">
        <div className="space-y-6">
          {/* Header */}
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-primary via-purple-400 to-pink-400 bg-clip-text text-transparent">
                Calendário de Reuniões
              </h1>
              <p className="text-muted-foreground mt-1">
                Gerencie suas reuniões e compromissos conectados ao Google Calendar
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Button
                onClick={() => refetch()}
                variant="outline"
                size="sm"
                className="h-10"
                data-testid="button-refresh-calendar"
              >
                <RefreshCw className="w-4 h-4 mr-2" />
                Atualizar
              </Button>
              <Button
                onClick={openGoogleCalendar}
                className="h-10"
                data-testid="button-open-google-calendar"
              >
                <Calendar className="w-4 h-4 mr-2" />
                Abrir Google Calendar
              </Button>
            </div>
          </div>

          {error && (
            <Card className="border-destructive/50 bg-destructive/10">
              <CardHeader>
                <CardTitle className="text-destructive">Erro ao carregar calendário</CardTitle>
                <CardDescription>
                  {calendarData?.warning || 'Não foi possível conectar ao Google Calendar. Verifique as configurações.'}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button onClick={() => refetch()} variant="outline" size="sm">
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Tentar novamente
                </Button>
              </CardContent>
            </Card>
          )}

          {/* Status da conexão */}
          {calendarData && (
            <Card className="glass-card">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-primary" />
                    Status da Integração
                  </CardTitle>
                  <Badge variant={calendarData.source === 'google_calendar' ? 'default' : 'secondary'}>
                    {calendarData.source === 'google_calendar' ? 'Conectado' : 'Dados de Teste'}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm">
                  <p className="text-muted-foreground">
                    Fonte: {calendarData.source === 'google_calendar' ? 'Google Calendar' : 'Dados mockados'}
                  </p>
                  <p className="text-muted-foreground">
                    Total de eventos: {calendarData.total || 0}
                  </p>
                  {calendarData.warning && (
                    <p className="text-amber-600 dark:text-amber-400">⚠️ {calendarData.warning}</p>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Lista de eventos */}
          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-foreground">Próximos Eventos</h2>
            
            {hasEvents ? (
              <div className="grid gap-4">
                {events.map((event: any, index: number) => (
                  <Card key={event.id || index} className="glass-card hover:glass-card-hover transition-all duration-200" data-testid={`card-event-${event.id || index}`}>
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between">
                        <div className="space-y-3 flex-1">
                          <div className="flex items-center gap-3">
                            <h3 className="font-semibold text-lg text-foreground" data-testid={`text-event-title-${event.id || index}`}>
                              {event.title || event.summary || 'Evento sem título'}
                            </h3>
                            <Badge variant={event.status === 'confirmado' ? 'default' : 
                                           event.status === 'cancelado' ? 'destructive' : 'secondary'}>
                              {event.status === 'confirmado' ? 'Confirmado' : 
                               event.status === 'provisorio' ? 'Provisório' : 
                               event.status === 'cancelado' ? 'Cancelado' : 'Pendente'}
                            </Badge>
                          </div>
                          
                          {event.description && (
                            <p className="text-muted-foreground text-sm" data-testid={`text-event-description-${event.id || index}`}>
                              {event.description}
                            </p>
                          )}
                          
                          <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                            <div className="flex items-center gap-2">
                              <Calendar className="w-4 h-4" />
                              <span>{formatEventDate(event.date)}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Clock className="w-4 h-4" />
                              <span>{event.time}</span>
                              {event.duration && <span>({event.duration} min)</span>}
                            </div>
                            {event.client && (
                              <div className="flex items-center gap-2">
                                <Users className="w-4 h-4" />
                                <span data-testid={`text-event-client-${event.id || index}`}>{event.client}</span>
                              </div>
                            )}
                            {event.location && (
                              <div className="flex items-center gap-2">
                                <MapPin className="w-4 h-4" />
                                <span>{event.location}</span>
                              </div>
                            )}
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-2 ml-4">
                          {event.type === 'video' && (
                            <Video className="w-4 h-4 text-primary" />
                          )}
                          {event.type === 'presential' && (
                            <MapPin className="w-4 h-4 text-primary" />
                          )}
                          {event.meetLink && (
                            <Button
                              onClick={() => openMeetLink(event.meetLink)}
                              variant="outline"
                              size="sm"
                              className="h-8"
                              data-testid={`button-meet-${event.id || index}`}
                            >
                              <Video className="w-3 h-3 mr-1" />
                              Meet
                            </Button>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card className="glass-card">
                <CardContent className="p-12 text-center">
                  <Calendar className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-foreground mb-2">Nenhum evento encontrado</h3>
                  <p className="text-muted-foreground mb-4">
                    Não há eventos programados no momento ou a conexão com o Google Calendar não foi estabelecida.
                  </p>
                  <div className="flex justify-center gap-3">
                    <Button onClick={() => refetch()} variant="outline" size="sm">
                      <RefreshCw className="w-4 h-4 mr-2" />
                      Recarregar
                    </Button>
                    <Button onClick={openGoogleCalendar} size="sm">
                      <Calendar className="w-4 h-4 mr-2" />
                      Abrir Google Calendar
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Integração com Google Calendar */}
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-primary" />
                Google Calendar
              </CardTitle>
              <CardDescription>
                Visualize seu calendário completo diretamente do Google
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <iframe
                  src={`https://calendar.google.com/calendar/embed?height=600&wkst=1&bgcolor=%23ffffff&ctz=America%2FSao_Paulo&showCalendars=1&showTabs=1&showPrint=0&showNav=1&showDate=1&showTitle=0&mode=WEEK`}
                  className="w-full h-96 rounded-lg border border-border"
                  frameBorder="0"
                  scrolling="no"
                  data-testid="iframe-google-calendar"
                />
                <div className="flex items-center justify-between text-sm text-muted-foreground">
                  <p>Calendário integrado do Google Calendar</p>
                  <Button
                    onClick={openGoogleCalendar}
                    variant="link"
                    size="sm"
                    className="h-auto p-0"
                  >
                    Abrir em nova aba →
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default CalendarPage;