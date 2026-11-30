<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Symfony\Component\HttpFoundation\Response;

class SelectDatabaseConnection
{
    public function handle(Request $request, Closure $next): Response
    {
         if (app()->environment('local')) {
              DB::setDefaultConnection('pgsqlassefrakdev');

             return $next($request);
         }
        // The session is available because this middleware runs
        // inside the web middleware group, after StartSession.
        $defaultMode = match (app()->environment()) {
              //'local'      => 'dev',
              'production' => 'production',
              default      => 'production',
        };

        $mode = $request->header(
            'X-Database-Mode',
            $request->query(
                'database_mode',
                $request->session()->get('database_mode', $defaultMode)
            )
        );

        $connection = match ($mode) {
            'dev'          => 'pgsqlassefrakdev',
            'homologation' => 'pgsqlassefrakhomo',
            'production'   => 'pgsqlassefrak',
            default        => 'pgsqlassefrak',
        };

        DB::setDefaultConnection($connection);

        return $next($request);
    }
}
